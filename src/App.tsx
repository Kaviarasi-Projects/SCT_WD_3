import React, { useState, useEffect } from 'react';
import { Users, User, RotateCcw, Trophy, Minus } from 'lucide-react';

type Player = 'X' | 'O' | null;
type GameMode = 'pvp' | 'pvc' | null;
type GameStatus = 'playing' | 'won' | 'draw';

interface GameState {
  board: Player[];
  currentPlayer: Player;
  gameStatus: GameStatus;
  winner: Player;
  mode: GameMode;
}

function App() {
  const [gameState, setGameState] = useState<GameState>({
    board: Array(9).fill(null),
    currentPlayer: 'X',
    gameStatus: 'playing',
    winner: null,
    mode: null,
  });

  const [scores, setScores] = useState({
    player: 0,
    computer: 0,
    draws: 0,
  });

  const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  const checkWinner = (board: Player[]): Player => {
    for (const combination of winningCombinations) {
      const [a, b, c] = combination;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }
    return null;
  };

  const checkDraw = (board: Player[]): boolean => {
    return board.every(cell => cell !== null) && !checkWinner(board);
  };

  const getComputerMove = (board: Player[]): number => {
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        const testBoard = [...board];
        testBoard[i] = 'O';
        if (checkWinner(testBoard) === 'O') {
          return i;
        }
      }
    }

    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        const testBoard = [...board];
        testBoard[i] = 'X';
        if (checkWinner(testBoard) === 'X') {
          return i;
        }
      }
    }

    if (!board[4]) return 4;

    const corners = [0, 2, 6, 8];
    const availableCorners = corners.filter(i => !board[i]);
    if (availableCorners.length > 0) {
      return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }

    const availableSpaces = board.map((cell, index) => cell === null ? index : null)
      .filter(index => index !== null) as number[];
    
    return availableSpaces[Math.floor(Math.random() * availableSpaces.length)];
  };

  const handleCellClick = (index: number) => {
    if (gameState.board[index] || gameState.gameStatus !== 'playing') return;

    const newBoard = [...gameState.board];
    newBoard[index] = gameState.currentPlayer;

    const winner = checkWinner(newBoard);
    const isDraw = checkDraw(newBoard);

    if (winner) {
      setGameState(prev => ({
        ...prev,
        board: newBoard,
        gameStatus: 'won',
        winner,
      }));
      
      if (gameState.mode === 'pvc') {
        if (winner === 'X') {
          setScores(prev => ({ ...prev, player: prev.player + 1 }));
        } else {
          setScores(prev => ({ ...prev, computer: prev.computer + 1 }));
        }
      }
    } else if (isDraw) {
      setGameState(prev => ({
        ...prev,
        board: newBoard,
        gameStatus: 'draw',
      }));
      
      if (gameState.mode === 'pvc') {
        setScores(prev => ({ ...prev, draws: prev.draws + 1 }));
      }
    } else {
      setGameState(prev => ({
        ...prev,
        board: newBoard,
        currentPlayer: prev.currentPlayer === 'X' ? 'O' : 'X',
      }));
    }
  };

  useEffect(() => {
    if (gameState.mode === 'pvc' && 
        gameState.currentPlayer === 'O' && 
        gameState.gameStatus === 'playing') {
      
      const timer = setTimeout(() => {
        const computerMove = getComputerMove(gameState.board);
        handleCellClick(computerMove);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [gameState.currentPlayer, gameState.mode, gameState.gameStatus]);

  const resetGame = () => {
    setGameState(prev => ({
      ...prev,
      board: Array(9).fill(null),
      currentPlayer: 'X',
      gameStatus: 'playing',
      winner: null,
    }));
  };

  const selectMode = (mode: GameMode) => {
    setGameState(prev => ({
      ...prev,
      mode,
      board: Array(9).fill(null),
      currentPlayer: 'X',
      gameStatus: 'playing',
      winner: null,
    }));
  };

  const backToMenu = () => {
    setGameState(prev => ({
      ...prev,
      mode: null,
      board: Array(9).fill(null),
      currentPlayer: 'X',
      gameStatus: 'playing',
      winner: null,
    }));
  };

  const getStatusMessage = () => {
    if (gameState.gameStatus === 'won') {
      if (gameState.mode === 'pvc') {
        return gameState.winner === 'X' ? 'You Win! 🎉' : 'Computer Wins! 🤖';
      } else {
        return `Player ${gameState.winner} Wins! 🎉`;
      }
    } else if (gameState.gameStatus === 'draw') {
      return "It's a Draw! 🤝";
    } else {
      if (gameState.mode === 'pvc') {
        return gameState.currentPlayer === 'X' ? 'Your Turn' : 'Computer Thinking...';
      } else {
        return `Player ${gameState.currentPlayer}'s Turn`;
      }
    }
  };

  if (!gameState.mode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 to-white flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-6 w-80 border-2 border-pink-200">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-pink-500 mb-2">Tic Tac Toe</h1>
            <p className="text-pink-400">Choose your game mode</p>
          </div>
          
          <div className="space-y-4">
            <button
              onClick={() => selectMode('pvp')}
              className="w-full bg-pink-300 hover:bg-pink-400 text-white rounded-xl p-4 transition-all duration-200 transform hover:scale-105 hover:shadow-lg flex items-center justify-center gap-3"
            >
              <Users size={20} />
              <span className="text-base font-semibold">Player vs Player</span>
            </button>
            
            <button
              onClick={() => selectMode('pvc')}
              className="w-full bg-pink-200 hover:bg-pink-300 text-pink-700 rounded-xl p-4 transition-all duration-200 transform hover:scale-105 hover:shadow-lg flex items-center justify-center gap-3"
            >
              <User size={20} />
              <span className="text-base font-semibold">Player vs Computer</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 to-white flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-96 border-2 border-pink-200">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={backToMenu}
            className="px-3 py-2 bg-pink-50 hover:bg-pink-100 rounded-lg transition-colors duration-200 text-pink-500 font-medium text-sm"
          >
            ← Back
          </button>
          
          <h1 className="text-xl font-bold text-pink-500">
            {gameState.mode === 'pvc' ? 'vs Computer' : 'Player vs Player'}
          </h1>
          
          <button
            onClick={resetGame}
            className="p-2 bg-pink-100 hover:bg-pink-200 rounded-lg transition-colors duration-200 text-pink-500"
          >
            <RotateCcw size={18} />
          </button>
        </div>

        {gameState.mode === 'pvc' && (
          <div className="bg-pink-50 rounded-xl p-3 mb-6 border border-pink-100">
            <div className="flex justify-between items-center text-sm font-medium text-pink-600">
              <div className="flex items-center gap-1">
                <Trophy size={14} />
                <span>You: {scores.player}</span>
              </div>
              <div className="flex items-center gap-1">
                <Minus size={14} />
                <span>Draws: {scores.draws}</span>
              </div>
              <div className="flex items-center gap-1">
                <span>Computer: {scores.computer}</span>
                <Trophy size={14} />
              </div>
            </div>
          </div>
        )}

        <div className="text-center mb-6">
          <div className={`text-xl font-bold px-4 py-2 rounded-lg ${
            gameState.gameStatus === 'won' && gameState.winner === 'X' 
              ? 'bg-pink-100 text-pink-600'
              : gameState.gameStatus === 'won' && gameState.winner === 'O'
              ? 'bg-pink-200 text-pink-700'
              : gameState.gameStatus === 'draw'
              ? 'bg-pink-50 text-pink-600'
              : 'bg-pink-50 text-pink-600'
          }`}>
            {getStatusMessage()}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-6">
          {gameState.board.map((cell, index) => (
            <button
              key={index}
              onClick={() => handleCellClick(index)}
              disabled={cell !== null || gameState.gameStatus !== 'playing'}
              className={`aspect-square bg-pink-50 hover:bg-pink-100 border-2 border-pink-200 rounded-lg text-3xl font-bold transition-all duration-200 transform hover:scale-105 ${
                cell === 'X' ? 'text-pink-500' : cell === 'O' ? 'text-pink-700' : ''
              } ${
                gameState.gameStatus !== 'playing' ? 'cursor-not-allowed opacity-75' : 'hover:shadow-md'
              }`}
            >
              {cell}
            </button>
          ))}
        </div>

        {gameState.gameStatus !== 'playing' && (
          <button
            onClick={resetGame}
            className="w-full bg-pink-400 hover:bg-pink-500 text-white rounded-xl py-3 font-semibold transition-all duration-200 transform hover:scale-105 hover:shadow-lg"
          >
            Play Again
          </button>
        )}
      </div>
    </div>
  );
}

export default App;
