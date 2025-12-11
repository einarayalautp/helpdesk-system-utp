from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.comment import Comment
from app.models.ticket import Ticket
from app.models.user import User
from app.schemas.comment import CommentCreate, CommentResponse, CommentWithUser
from app.dependencies import get_current_user

router = APIRouter()

@router.post("/{ticket_id}/comments", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
async def create_comment(
    ticket_id: int,
    comment: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Crear un nuevo comentario en un ticket"""
    # Verificar que el ticket existe
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket no encontrado")
    
    # Crear el comentario
    db_comment = Comment(
        ticket_id=ticket_id,
        user_id=current_user.id,
        content=comment.content,
        is_internal=comment.is_internal
    )
    
    db.add(db_comment)
    db.commit()
    db.refresh(db_comment)
    
    return db_comment


@router.get("/{ticket_id}/comments", response_model=List[CommentWithUser])
async def get_ticket_comments(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Obtener todos los comentarios de un ticket"""
    # Verificar que el ticket existe
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket no encontrado")
    
    # Obtener comentarios con información del usuario
    comments = db.query(Comment).filter(Comment.ticket_id == ticket_id).all()
    
    # Agregar información del usuario a cada comentario
    comments_with_user = []
    for comment in comments:
        user = db.query(User).filter(User.id == comment.user_id).first()
        comment_dict = {
            "id": comment.id,
            "ticket_id": comment.ticket_id,
            "user_id": comment.user_id,
            "content": comment.content,
            "is_internal": comment.is_internal,
            "created_at": comment.created_at,
            "user_name": user.full_name if user else "Usuario Desconocido",
            "user_email": user.email if user else ""
        }
        comments_with_user.append(comment_dict)
    
    return comments_with_user