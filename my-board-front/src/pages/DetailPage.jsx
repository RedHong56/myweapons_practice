import api from "../api";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";


export default function DetailPage() {
    const [board, setBoard] = useState(null);
    const { boardId } = useParams();
    const navigate = useNavigate();
    const [comments, setComments] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);

    const { sessionId } = useAuth();

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post(`/comments`, {
                content: e.target.content.value,
                board_id: boardId,
                session_id: sessionId
            });
            setComments([...comments, response.data]);
            e.target.content.value = "";
        } catch (error) {
            console.error("댓글 등록 중 오류 발생:", error);
        }
    };

    useEffect(() => {
        const fetchBoard = async () => {
            try {
                const response = await api.get(`/boards/${boardId}`);
                setBoard(response.data);

                const response2 = await api.get(`/comments?board_id=${boardId}`);
                setComments(response2.data.items);

                // Fetch Current User
                if (sessionId) {
                    try {
                        const me = await api.get(`/me?session_id=${sessionId}`);
                        setCurrentUser(me.data);
                    } catch (e) {
                        console.error("User Check Failed");
                    }
                }
            } catch (error) {
                console.error("게시글 조회 중 오류 발생:", error);
            }
        };
        fetchBoard();
    }, [boardId, sessionId]);

    const handleDelete = async () => {
        if (!window.confirm("정말 삭제하시겠습니까?")) return;
        try {
            await api.delete(`/boards/${boardId}?session_id=${sessionId}`);
            alert("삭제되었습니다.");
            navigate("/boards");
        } catch (error) {
            console.error("삭제 실패:", error);
            alert("삭제 실패");
        }
    }

    if (!board) {
        return <div>로딩</div>;
    }


    return (
        <div className="bg-white w-1200 rounded-lg duration-300 overflow-hidden border border-gray-100">
            {/* board */}
            <div className="p-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-2 line-clamp-1 ">{board.title}</h1>
                <p className="text-gray-600 text-lg mb-4 line-clamp-3 h-16">{board.content}</p>

                <div className="relative flex justify-center items-center mt-6 h-10">
                    {/* 버튼 그룹: 중앙 닫기 버튼 + 수정/삭제(권한 있을 시) */}
                    <div className="flex gap-2">
                        <button className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded transition-colors" onClick={() => navigate(`/boards`)}>닫기</button>
                        {currentUser && board.user.id === currentUser.id && (
                            <>
                                <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors" onClick={() => navigate(`/edit/${boardId}`)}>수정</button>
                                <button className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors" onClick={handleDelete}>삭제</button>
                            </>
                        )}
                    </div>

                    {/* 우측 정보 (절대 위치) */}
                    <div className="absolute right-0 flex flex-col items-end text-sm">
                        <span className="text-gray-600 font-bold">Writer: {board.user.username}</span>
                        <span className="text-xs text-gray-400">Date: {board.date.slice(0, 4)}년{board.date.slice(5, 7)}월{board.date.slice(8, 10)}일</span>
                    </div>
                </div>
            </div>

            {/* 댓글 */}
            <div className="p-4 bg-gray-100 outline outline-gray-200 rounded-lg">
                <span className="text-center block font-bold text-lg mb-4">{comments.length}개의 댓글</span>
                <form onSubmit={handleCommentSubmit} className="mb-6">
                    <div className="flex justify-between w-full gap-2">
                        <input type="text" className="border border-gray-200 rounded px-4 py-2 w-full focus:outline-none focus:border-blue-500" name="content" placeholder="댓글을 입력해주세요" />
                        <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 w-20 rounded font-bold transition-colors">등록</button>
                    </div>
                </form>
                {/* list */}
                <div className="space-y-4">
                    {comments.map((comment) => (
                        <div key={comment.id} className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex justify-between items-center mb-2">
                                <span className="font-bold text-gray-800">{comment.user?.username || "알 수 없음"}</span>
                                <span className="text-xs text-gray-400">{comment.date?.slice(0, 10)}</span>
                            </div>
                            <p className="text-gray-700">{comment.content}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}