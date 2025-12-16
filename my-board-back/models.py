from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class Board(Base):
    __tablename__ = "boards"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id")) # 외래키
    title = Column(String, index=True)
    content = Column(Text)
    date = Column(DateTime, default=datetime.now())

    user = relationship("User", back_populates="boards") # 외래키
    comments = relationship("Comment", back_populates="board")

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    password = Column(String)

    boards = relationship("Board", back_populates="user") # 외래키
    comments = relationship("Comment", back_populates="user")

#comment
class Comment(Base):
    __tablename__ = "comments"
    id = Column(Integer, primary_key=True, index=True)
    board_id = Column(Integer, ForeignKey("boards.id")) # 외래키
    user_id = Column(Integer, ForeignKey("users.id")) # 외래키
    content = Column(Text)
    date = Column(DateTime, default=datetime.now()) 

    user = relationship("User", back_populates="comments") # 외래키
    board = relationship("Board", back_populates="comments") # 외래키