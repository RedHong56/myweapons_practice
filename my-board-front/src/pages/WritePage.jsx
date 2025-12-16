import api from "../api";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function WritePage() {
    const navigate = useNavigate();
    const { sessionId } = useAuth();
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");

    const handlePosting = async (e) => {
        e.preventDefault();
        try {
            await api.post("/boards", {
                title,
                content,
                date: new Date(),
                session_id: sessionId
            });
            alert("게시글 작성 성공!");
            navigate("/boards");
        } catch {
            alert("게시글 작성 실패");
        }
    }

    const handleCancel = () => {
        navigate("/boards");
    }

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold text-center"> 게시글 작성</h1>
            <form className="mt-4 mx-auto w-1/2 flex flex-col gap-4">
                <input className="border border-gray-300 rounded px-2 py-1" type="text" placeholder="제목" onChange={e => setTitle(e.target.value)} />
                <textarea className="border border-gray-300 rounded px-2 py-1 w-full h-96" placeholder="내용" onChange={e => setContent(e.target.value)}></textarea>
                <div className="flex justify-between">
                    <button type="submit" className="size-1/2 bg-blue-500 text-white px-4 py-2 rounded" onClick={handlePosting}>작성</button>
                    <button type="submit" className="size-1/2 bg-gray-500 text-white px-4 py-2 rounded" onClick={handleCancel}>취소</button>
                </div>
            </form>
        </div>
    )
}