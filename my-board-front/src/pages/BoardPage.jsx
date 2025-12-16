import api from "../api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

import BoardCard from "../components/BoardCard";


export default function BoardPage() {
    const navigate = useNavigate(); // 페이지 이동
    const { logout, sessionId } = useAuth();// 세션 관리

    const [username, setUsername] = useState(""); // 사용자 이름
    const [boards, setBoards] = useState([]);

    const [sort, setSort] = useState("new"); // 시간순 정렬
    const [page, setPage] = useState(1); // 현재 페이지
    const [total, setTotal] = useState(0); // 총 게시글 수
    const limit = 8;
    // 로그아웃
    const handleLogout = async () => {
        await api.post("/logout", {
            session_id: sessionId
        });
        logout(); // Context를 통해 로그아웃 처리
        alert("로그아웃 성공!");
        navigate("/");
    }
    const handleWrite = () => {
        navigate("/write");
    }

    // 렌더시 (DOM 변경시) boards 데이터 가져오기
    useEffect(() => {
        console.log("boards render");
        const fetchBoards = async () => {
            const skip = (page - 1) * limit;
            const order = sort === "new" ? "desc" : "asc";
            try {
                const response = await api.get(`/boards?skip=${skip}&limit=${limit}&order=${order}`);
                setBoards(response.data.items);
                setTotal(response.data.total);

            } catch (error) {
                console.error("게시글 조회 중 오류 발생:", error);
            }
        };
        fetchBoards();
    }, [page, sort]);

    return (
        <div className="h-screen overflow-y-auto overflow-x-hidden">
            {/* 상단 */}
            < div className="p-6" >
                <h1 className="text-2xl font-bold float-left mb-4">게시판</h1>
                <button className="bg-red-500 text-white float-right px-4 py-2 rounded" onClick={handleLogout}>로그아웃</button>
                <button className="bg-green-500 text-white float-right px-4 py-2 rounded mr-2">마이페이지</button>
                {/* <text className="text-xl font-bold float-right mb-4 mr-4"> username = {borad} </text> */}
            </div >

            {/* 페이지네이션 */}
            < div className="flex justify-center p-4 gap-4 mt-4 pb-4" >
                <button className={`px-4 py-2 rounded ${page === 1 ? 'bg-gray-300' : 'bg-blue-500 text-white'}`}
                    onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}> 이전</button>
                <span className="text-xl font-bold py-2">{page} 페이지</span>
                <button className={`px-4 py-2 rounded ${page === Math.ceil(total / limit) ? 'bg-gray-300' : 'bg-blue-500 text-white'}`}
                    onClick={() => setPage(Math.min(page + 1, Math.ceil(total / limit)))}>다음</button>
                {/* 시간순 정렬 */}
                <button className="bg-purple-500 text-white right-0 mr-6 absolute px-4 py-2 rounded " onClick={() => setSort(sort === "new" ? "old" : "new")}>정렬:{sort === "new" ? "오래된순" : "최신순"}</button>
            </div >
            {/* Card 그리드 */}
            {/* Card 그리드 */}
            <div className="bg-gray-200 rounded-lg grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4">
                {boards.map(board => (
                    <BoardCard key={board.id} id={board.id} title={board.title} content={board.content} username={board.user.username} date={board.date} />
                ))}
            </div>
            <div className="p-4 flex justify-end">
                <button className="bg-blue-500 text-white px-4 py-2 rounded" onClick={handleWrite}>글쓰기</button>
            </div>
        </div >
    );
}
