import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react';
import api from '../api';

export default function BoardCard({ title, content, date, id, username }) {
    const navigate = useNavigate();
    const [comments, setComments] = useState([]);

    const handleDetail = () => {
        navigate(`/detail/${id}`);
    }
    useEffect(() => {
        const fetchComments = async () => {
            try {
                const response = await api.get(`/comments?board_id=${id}`);
                setComments(response.data.items);
            } catch (error) {
                console.error("댓글 조회 중 오류 발생:", error);
            }
        };
        fetchComments();
    }, [id]);


    return (
        <div className="bg-white w-full h-64 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300
            overflow-hidden cursor-pointer border border-gray-100 flex flex-col justify-between" onClick={handleDetail}>
            <div className="p-4">
                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1 ">{title}</h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3 h-16">{content}</p>

                <div className="text-xs text-gray-400 border-t pt-3 flex justify-between">
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3 h-16 ">{username}</p>
                    <div className="flex justify-center">
                        <span>{comments.length}개의 댓글</span>
                    </div>
                </div>
                <span className="text-xs text-gray-400">{date.slice(0, 4)}년{date.slice(5, 7)}월{date.slice(8, 10)}일</span>
            </div>
        </div>
    );
}
