from fastapi import FastAPI, Depends, status, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy.orm import Session
from database import get_db

import uuid
from typing import List, Optional
import models, schemas


# 접속자 명부
sessions = {}

app = FastAPI()

# CORS 설정
origins = [
    "http://localhost:5173",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


#User API
@app.post("/users/", response_model=schemas.User, status_code=status.HTTP_201_CREATED)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # 기존 유저 확인
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="이미 존재하는 아이디입니다.")

    password = user.password
    
    # DB 저장
    new_user = models.User(username=user.username, password=password)
    #ORM 명령어
    db.add(new_user) 
    db.commit()
    db.refresh(new_user)
    
    return new_user

@app.post("/login")
def login(user_data: schemas.UserLogin, db: Session = Depends(get_db)):
    # db 탐색
    db_user = db.query(models.User).filter(models.User.username == user_data.username).first()
    
    # DEBUG: print(f"DEBUG: Found User: {db_user}")

    # 예외처리
    if not db_user or db_user.password != user_data.password:
        raise HTTPException(status_code=401, detail="아이디 혹은 비밀번호가 틀렸습니다.")
    
    # 세션 발급
    session_id = str(uuid.uuid4())
    sessions[session_id] = db_user.id
    return {"session_id": session_id}

@app.post("/logout")
def logout(request: schemas.UserLogout):
    if request.session_id in sessions:
        del sessions[request.session_id]
    return {"message": "로그아웃 성공!"}

@app.get("/users/{user_id}")
def get_user(user_id: int, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="해당 ID의 유저가 없습니다.")
    return db_user

@app.get("/me", response_model=schemas.User)
def get_current_user_info(session_id: str, db: Session = Depends(get_db)):
    if session_id not in sessions:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    
    user_id = sessions[session_id]
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    return db_user




#Create Board
@app.post("/boards", response_model=schemas.Board, status_code=status.HTTP_201_CREATED)
def create_board(board: schemas.BoardCreate, db: Session = Depends(get_db)):
    # 세션 확인
    # print(f"DEBUG: Current Sessions: {sessions}")
    # print(f"DEBUG: Received Session ID: {board.session_id}")
    if board.session_id not in sessions:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="로그인 후 이용해주세요.")
    
    # DB 저장
    new_board = models.Board(title=board.title, content=board.content, date=board.date, user_id=sessions[board.session_id])
    db.add(new_board)
    db.commit()
    db.refresh(new_board)
    
    return new_board

# GET boards
@app.get("/boards", response_model=schemas.BoardListResponse, status_code=status.HTTP_200_OK)
def get_boards(skip = 0, limit = 8, user_id: Optional[int] = None, order: Optional[str] = "desc", db: Session = Depends(get_db)):
    query = db.query(models.Board)

    # Sort
    if order == "asc":
        query = query.order_by(models.Board.date.asc())
    else:
        query = query.order_by(models.Board.date.desc())
    
    if user_id:
        query = query.filter(models.Board.user_id == user_id)
        
    boards_list = query.offset(skip).limit(limit).all()
    total = query.count()
    return {"total": total, "items": boards_list}

# GET board detail
@app.get("/boards/{board_id}", response_model=schemas.Board, status_code=status.HTTP_200_OK)
def get_board(board_id: int, db: Session = Depends(get_db)):
    # DB에서 board_id로 찾기
    board = db.query(models.Board).filter(models.Board.id == board_id).first()
    
    #error
    if not board:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="게시글을 찾을 수 없습니다.")
    
    return board

# Update Board
@app.put("/boards/{board_id}", response_model=schemas.Board)
def update_board(board_id: int, board_update: schemas.BoardUpdate, db: Session = Depends(get_db)):
    # DB Search
    board = db.query(models.Board).filter(models.Board.id == board_id).first()
    if not board:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="게시글을 찾을 수 없습니다.")

    # Auth Check
    if board_update.session_id not in sessions:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="로그인 필요")
    
    if board.user_id != sessions[board_update.session_id]:
         raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="작성자만 수정할 수 있습니다.")

    # Update
    board.title = board_update.title
    board.content = board_update.content
    
    db.commit()
    db.refresh(board)
    return board

# Delete Board
@app.delete("/boards/{board_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_board(board_id: int, session_id: str, db: Session = Depends(get_db)):
    # DB Search
    board = db.query(models.Board).filter(models.Board.id == board_id).first()
    if not board:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="게시글을 찾을 수 없습니다.")
    
    # Auth Search
    if session_id not in sessions:
         raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="로그인 필요")

    if board.user_id != sessions[session_id]:
         raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="작성자만 삭제할 수 있습니다.")

    db.delete(board)
    db.commit()
    return {"detail": "삭제되었습니다."}

# Create Comment
@app.post("/comments", response_model=schemas.Comment, status_code=status.HTTP_201_CREATED)
def create_comment(comment: schemas.CommentCreate, db: Session = Depends(get_db)):
    # 세션 확인
    if comment.session_id not in sessions:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="로그인 후 이용해주세요.")
    
    # DB 저장
    new_comment = models.Comment(content=comment.content, board_id=comment.board_id, user_id=sessions[comment.session_id])
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)
    
    return new_comment

# GET comments
@app.get("/comments", response_model=schemas.CommentListResponse, status_code=status.HTTP_200_OK)
def get_comments(skip = 0, limit = 8, board_id: Optional[int] = None, order: Optional[str] = "desc", db: Session = Depends(get_db)):
    query = db.query(models.Comment)
    query = query.order_by(models.Comment.date.desc())
    
    if board_id:
        query = query.filter(models.Comment.board_id == board_id)
    
    comments_list = query.all()
    total = query.count()
    return {"total": total, "items": comments_list}
