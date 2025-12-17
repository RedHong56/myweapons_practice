import api from "../api";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function EditPage() {
    const navigate = useNavigate();
    const { boardId } = useParams();
    const { sessionId } = useAuth();
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");

    useEffect(() => {
        const fetchBoard = async () => {
            try {
                const response = await api.get(`/boards/${boardId}`);
                setTitle(response.data.title);
                setContent(response.data.content);
            } catch (error) {
                console.error("게시글 로딩 실패:", error);
                alert("게시글을 불러오지 못했습니다.");
                navigate("/boards");
            }
        };
        fetchBoard();
    }, [boardId, navigate]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/boards/${boardId}`, {
                title,
                content,
                session_id: sessionId
            });
            alert("게시글 수정 성공!");
            navigate(`/detail/${boardId}`);
        } catch (error) {
            console.error("수정 실패:", error);
            alert("게시글 수정 실패 (권한이 없거나 오류 발생)");
        }
    }

    const handleCancel = () => {
        navigate(`/detail/${boardId}`);
    }

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold text-center"> 게시글 수정</h1>
            <form className="mt-4 mx-auto w-1/2 flex flex-col gap-4">
                <input className="border border-gray-300 rounded px-2 py-1" type="text" placeholder="제목" value={title} onChange={e => setTitle(e.target.value)} />
                <textarea className="border border-gray-300 rounded px-2 py-1 w-full h-96" placeholder="내용" value={content} onChange={e => setContent(e.target.value)}></textarea>
                <div className="flex justify-between">
                    <button type="submit" className="size-1/2 bg-blue-500 text-white px-4 py-2 rounded" onClick={handleUpdate}>수정 완료</button>
                    <button type="button" className="size-1/2 bg-gray-500 text-white px-4 py-2 rounded" onClick={handleCancel}>취소</button>
                </div>
            </form>
        </div>
    )
}
