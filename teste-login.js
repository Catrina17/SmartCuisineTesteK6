import http from "k6/http";
import { check } from "k6";

export const options = {
    vus: 1,
    duration: "10s",
};

const BASE_URL = "https://abcgjl-smartcusine-backend-api.onrender.com";

export default function () {
    const payload = JSON.stringify({
        email: "laurabm@email.com",
        senha: "1234567",
    });

    const res = http.post(`${BASE_URL}/auth/login`, payload, {
        headers: {
            "Content-Type": "application/json",
        },
        timeout: "180s",
    });

    console.log("STATUS:", res.status);
    console.log("BODY:", res.body);

    check(res, {
        "login retornou 200": (r) => r.status === 200,
        "retornou token": (r) => r.body && r.body.includes("token"),
    });
}