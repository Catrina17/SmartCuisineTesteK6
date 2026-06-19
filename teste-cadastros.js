import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
    setupTimeout: "180s",

    stages: [
        { duration: "10s", target: 1 },
        { duration: "20s", target: 3 },
        { duration: "10s", target: 0 },
    ],

    thresholds: {
        http_req_duration: ["p(95)<5000"],
        http_req_failed: ["rate<0.50"],
    },
};

const BASE_URL = "https://abcgjl-smartcusine-backend-api.onrender.com";

export function setup() {
    const loginPayload = JSON.stringify({
        email: "lauramb@email.com",
        senha: "1234567",
    });

    const loginRes = http.post(`${BASE_URL}/auth/login`, loginPayload, {
        headers: {
            "Content-Type": "application/json",
        },
        timeout: "120s",
    });

    console.log("LOGIN STATUS:", loginRes.status);
    console.log("LOGIN BODY:", loginRes.body);

    check(loginRes, {
        "Login retornou 200": (r) => r.status === 200,
        "Login retornou token": (r) => !!r.body && r.body.includes("token"),
    });

    if (loginRes.status !== 200 || !loginRes.body) {
        return {
            token: null,
            loginOk: false,
        };
    }

    return {
        token: loginRes.json("token"),
        loginOk: true,
    };
}

export default function (data) {
    if (!data.loginOk || !data.token) {
        console.log("Login falhou. Cadastros não foram executados.");
        sleep(1);
        return;
    }

    const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data.token}`,
    };

    const timestamp = Date.now();

    const insumo = JSON.stringify({
        nome: `Insumo teste ${timestamp}`,
        categoria: "Insumo",
        nomeInsumo: "Chocolate",
        unidadeMedida: "kg",
        quantidade: 10,
        validade: "2026-12-31",
    });

    const resInsumo = http.post(`${BASE_URL}/insumos`, insumo, {
        headers,
        timeout: "120s",
    });

    console.log("INSUMO STATUS:", resInsumo.status);
    console.log("INSUMO BODY:", resInsumo.body);

    check(resInsumo, {
        "Cadastro de insumo retornou 200 ou 201": (r) =>
            r.status === 200 || r.status === 201,
    });

    const equipamento = JSON.stringify({
        nome: `Equipamento teste ${timestamp}`,
        tipo: "Forno",
        status: "ATIVO",
    });

    const resEquipamento = http.post(`${BASE_URL}/equipamentos`, equipamento, {
        headers,
        timeout: "120s",
    });

    console.log("EQUIPAMENTO STATUS:", resEquipamento.status);
    console.log("EQUIPAMENTO BODY:", resEquipamento.body);

    check(resEquipamento, {
        "Cadastro de equipamento retornou 200 ou 201": (r) =>
            r.status === 200 || r.status === 201,
    });

    const fichaTecnica = JSON.stringify({
        nome: `Ficha teste ${timestamp}`,
        descricao: "Ficha técnica criada no teste k6",
        nomeFicha: "Brigadeiro",
        tipoEquipamento: "Fogão",
        temperaturaMinima: "15°C",
        temperaturaMaxima: "105°C",
        insumosUtilizados: "Chocolate",
        dataCriacao: "2050-08-09",
    });

    const resFicha = http.post(`${BASE_URL}/fichas-tecnicas`, fichaTecnica, {
        headers,
        timeout: "120s",
    });

    console.log("FICHA STATUS:", resFicha.status);
    console.log("FICHA BODY:", resFicha.body);

    check(resFicha, {
        "Cadastro de ficha técnica retornou 200 ou 201": (r) =>
            r.status === 200 || r.status === 201,
    });

    sleep(1);
}