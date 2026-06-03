#!/bin/bash
# ============================================
# Bilhar Arena - Iniciar Projeto
# ============================================
# Uso: ./start.sh
# Inicia backend (porta 8082) e frontend (porta 5173)

echo "============================================"
echo "  BILHAR ARENA - Iniciando..."
echo "============================================"

# Mata processos antigos nas portas
fuser -k 8082/tcp 5173/tcp 2>/dev/null

DIR="$(cd "$(dirname "$0")" && pwd)"

# Backend
echo "[BACKEND] Iniciando em http://localhost:8082 ..."
cd "$DIR/backend"
java -jar target/bilhar-arena-1.0.0.jar &
BACKEND_PID=$!
echo "[BACKEND] PID: $BACKEND_PID"

# Aguarda backend iniciar
sleep 8

# Frontend
echo "[FRONTEND] Iniciando em http://localhost:5173 ..."
cd "$DIR/frontend"
npm run dev &
FRONTEND_PID=$!
echo "[FRONTEND] PID: $FRONTEND_PID"

echo ""
echo "============================================"
echo "  ACESSE: http://localhost:5173/"
echo "  Backend: http://localhost:8082/"
echo "============================================"
echo ""
echo "Pressione Ctrl+C para parar ambos"

# Aguarda ambos
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" SIGINT SIGTERM
wait
