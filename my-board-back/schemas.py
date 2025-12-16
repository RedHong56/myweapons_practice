from pydantic import BaseModel
from datetime import datetime

# Base schema with common attributes
class BoardBase(BaseModel):
    title: str
    content: str

# Schema for creating a board (client sends this)
class BoardCreate(BoardBase):
    pass

# Schema for reading a board (server returns this)
class Board(BoardBase):
    id: int

    class Config:
        # Pydantic v2 configuration to read from ORM attributes
        from_attributes = True

#User
class UserBase(BaseModel): #공통 부분
    username: str #Column(String)
    

class UserCreate(UserBase):#가입할 때만 패스워드 필요
    password: str #Column(String)

class User(UserBase):#조회할 때
    id: int 

    class Config:
        # Pydantic v2 configuration to read from ORM attributes
        from_attributes = True


class UserLogin(BaseModel):
    username: str
    password: str

class UserLogout(BaseModel):
    session_id: str

#Board
class BoardBase(BaseModel):
    title: str
    content: str
    date: datetime

class BoardCreate(BoardBase):
    session_id: str

class Board(BoardBase):
    id: int
    user_id: int

    #외래키
    user: User
    
    class Config:
        from_attributes = True

class BoardListResponse(BaseModel):
    total: int
    items : list[Board]

#Comment
class CommentBase(BaseModel):
    content: str

class CommentCreate(CommentBase):
    board_id: int
    session_id: str

class Comment(CommentBase):
    id: int
    user_id: int
    board_id: int

    #외래키
    user: User
    board: Board    
    class Config:
        from_attributes = True

class CommentListResponse(BaseModel):
    total: int
    items : list[Comment]
