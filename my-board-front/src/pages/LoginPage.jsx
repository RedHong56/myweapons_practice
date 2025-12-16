import api from "../api";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [passwordConfirm, setPasswordConfirm] = useState("");

    const [isLoggedIn, setIsLoggedIn] = useState(true); // fasle = 회원가입, true = 로그인

    const navigate = useNavigate(); // 페이지 이동시키는 도구
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLoggedIn) { //login
            try {
                const res = await api.post("/login", { username, password });
                login(res.data.session_id); // Context를 통해 로그인 처리
                alert("로그인 성공!");
                navigate("/boards");
            } catch {
                alert("로그인 실패");
            }
        } else { //signup
            if (password !== passwordConfirm) {
                alert("비밀번호가 서로 달라요!");
                return; // 종료
            }
            try {
                await api.post("/users/", { username, password });
                alert("가입 성공! 이제 로그인 해주세요.");
                setIsLoggedIn(true); // 다시 로그인 화면으로 전환
            } catch {
                alert("가입 실패");
            }
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <h1>{isLoggedIn ? "로그인 화면" : "회원가입 화면"}</h1>
            <form onSubmit={handleSubmit}>
                <input className="border border-gray-300 rounded px-2 py-1" type="text" placeholder="아이디" onChange={e => setUsername(e.target.value)} />
                <br /><br />
                <input className="border border-gray-300 rounded px-2 py-1" type="password" placeholder="비밀번호" onChange={e => setPassword(e.target.value)} />
                <br /><br />
                {isLoggedIn ? null : <input className="border border-gray-300 rounded px-2 py-1" type="password" placeholder="비밀번호 확인" onChange={e => setPasswordConfirm(e.target.value)} />}

                <button className="bg-blue-500 text-white px-4 py-2 rounded" type="submit">{isLoggedIn ? "로그인" : "회원가입"}</button>
                <br />
                <button className="mt-2 bg-green-500 text-white px-4 py-2 rounded" type="button" onClick={() => setIsLoggedIn(!isLoggedIn)}>{isLoggedIn ? "회원가입 전환" : "로그인 전환"}</button>
            </form>
        </div>
    );
}
