from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class CommentBase(BaseModel):
    content: str
    is_internal: bool = False

class CommentCreate(CommentBase):
    pass

class CommentResponse(CommentBase):
    id: int
    ticket_id: int
    user_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class CommentWithUser(CommentResponse):
    user_name: str
    user_email: str