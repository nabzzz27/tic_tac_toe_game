# backend/src/ai_service.py
import random
from abc import ABC, abstractmethod
from typing import List, Optional, Tuple


class AIPlayer(ABC):
    """Abstract base class for all AI players"""
    
    def __init__(self, symbol: str = 'O'):
        self.symbol = symbol
        self.opponent_symbol = 'X' if symbol == 'O' else 'O'
    
    @abstractmethod
    def get_move(self, board: List[Optional[str]]) -> int:
        """Get the AI's next move given the current board state
        
        Args:
            board: List of 9 elements representing the board state
                   None for empty, 'X' or 'O' for occupied cells
        
        Returns:
            int: Index (0-8) of the chosen move
        """
        pass
    
    def get_available_moves(self, board: List[Optional[str]]) -> List[int]:
        """Get list of available (empty) cell indices"""
        return [i for i, cell in enumerate(board) if cell is None]
    
    def check_winner(self, board: List[Optional[str]]) -> Optional[str]:
        """Check if there's a winner on the current board"""
        winning_lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],  # Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8],  # Columns
            [0, 4, 8], [2, 4, 6]              # Diagonals
        ]
        
        for line in winning_lines:
            if (board[line[0]] and 
                board[line[0]] == board[line[1]] == board[line[2]]):
                return board[line[0]]
        
        return None
    
    def is_board_full(self, board: List[Optional[str]]) -> bool:
        """Check if the board is completely filled"""
        return all(cell is not None for cell in board)
    
    def find_winning_move(self, board: List[Optional[str]], symbol: str) -> Optional[int]:
        """Find a move that would result in an immediate win for the given symbol"""
        for move in self.get_available_moves(board):
            # Make a copy of the board and try the move
            test_board = board.copy()
            test_board[move] = symbol
            if self.check_winner(test_board) == symbol:
                return move
        return None


class EasyAI(AIPlayer):
    """Easy AI - Makes random valid moves"""
    
    def get_move(self, board: List[Optional[str]]) -> int:
        available_moves = self.get_available_moves(board)
        if not available_moves:
            raise ValueError("No available moves on the board")
        
        return random.choice(available_moves)


class MediumAI(AIPlayer):
    """Medium AI - Tries to win, blocks opponent wins, otherwise random"""
    
    def get_move(self, board: List[Optional[str]]) -> int:
        available_moves = self.get_available_moves(board)
        if not available_moves:
            raise ValueError("No available moves on the board")
        
        # 1. Try to win immediately
        winning_move = self.find_winning_move(board, self.symbol)
        if winning_move is not None:
            return winning_move
        
        # 2. Block opponent's winning move
        blocking_move = self.find_winning_move(board, self.opponent_symbol)
        if blocking_move is not None:
            return blocking_move
        
        # 3. Take center if available
        if 4 in available_moves:
            return 4
        
        # 4. Take corners if available
        corners = [0, 2, 6, 8]
        available_corners = [move for move in available_moves if move in corners]
        if available_corners:
            return random.choice(available_corners)
        
        # 5. Take any remaining move
        return random.choice(available_moves)


class HardAI(AIPlayer):
    """Hard AI - Uses Minimax algorithm for optimal play"""
    
    def get_move(self, board: List[Optional[str]]) -> int:
        available_moves = self.get_available_moves(board)
        if not available_moves:
            raise ValueError("No available moves on the board")
        
        # Use minimax to find the best move
        best_score = float('-inf')
        best_move = available_moves[0]
        
        for move in available_moves:
            # Make a copy of the board and try the move
            test_board = board.copy()
            test_board[move] = self.symbol
            
            # Calculate score using minimax
            score = self.minimax(test_board, depth=0, is_maximizing=False)
            
            if score > best_score:
                best_score = score
                best_move = move
        
        return best_move
    
    def minimax(self, board: List[Optional[str]], depth: int, is_maximizing: bool) -> int:
        """Minimax algorithm implementation"""
        winner = self.check_winner(board)
        
        # Terminal states
        if winner == self.symbol:
            return 10 - depth  # Prefer faster wins
        elif winner == self.opponent_symbol:
            return depth - 10  # Prefer slower losses
        elif self.is_board_full(board):
            return 0  # Draw
        
        available_moves = self.get_available_moves(board)
        
        if is_maximizing:
            # AI's turn - maximize score
            max_score = float('-inf')
            for move in available_moves:
                test_board = board.copy()
                test_board[move] = self.symbol
                score = self.minimax(test_board, depth + 1, False)
                max_score = max(max_score, score)
            return max_score
        else:
            # Opponent's turn - minimize score
            min_score = float('inf')
            for move in available_moves:
                test_board = board.copy()
                test_board[move] = self.opponent_symbol
                score = self.minimax(test_board, depth + 1, True)
                min_score = min(min_score, score)
            return min_score


def create_ai_player(difficulty: str, symbol: str = 'O') -> AIPlayer:
    """Factory function to create AI players based on difficulty"""
    difficulty = difficulty.lower()
    
    if difficulty == 'easy':
        return EasyAI(symbol)
    elif difficulty == 'medium':
        return MediumAI(symbol)
    elif difficulty == 'hard':
        return HardAI(symbol)
    else:
        raise ValueError(f"Unknown difficulty: {difficulty}. Use 'easy', 'medium', or 'hard'")
