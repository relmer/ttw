from flask import jsonify, Response, Blueprint, request
from models import db, Game, Publisher, Category
from sqlalchemy.orm import Query

# Create a Blueprint for games routes
games_bp = Blueprint('games', __name__)

def get_games_base_query() -> Query:
    return db.session.query(Game).join(
        Publisher, 
        Game.publisher_id == Publisher.id, 
        isouter=True
    ).join(
        Category, 
        Game.category_id == Category.id, 
        isouter=True
    )

@games_bp.route('/api/games', methods=['GET'])
def get_games() -> Response:
    """Get games with optional filtering and pagination.
    
    Query params:
        category_id: Filter by category (optional)
        publisher_id: Filter by publisher (optional)
        page: Page number, 1-indexed (default: 1)
        limit: Items per page (default: 12)
    
    Returns:
        JSON with games array and pagination metadata
    """
    # Start with base query
    games_query = get_games_base_query()
    
    # Apply optional filters
    category_id = request.args.get('category_id', type=int)
    publisher_id = request.args.get('publisher_id', type=int)
    
    if category_id:
        games_query = games_query.filter(Game.category_id == category_id)
    
    if publisher_id:
        games_query = games_query.filter(Game.publisher_id == publisher_id)
    
    # Pagination parameters
    page = request.args.get('page', default=1, type=int)
    limit = request.args.get('limit', default=12, type=int)
    
    # Ensure valid values
    page = max(1, page)
    limit = max(1, min(100, limit))  # Cap at 100 items per page
    
    # Get total count before pagination
    total = games_query.count()
    total_pages = (total + limit - 1) // limit  # Ceiling division
    
    # Apply pagination
    offset = (page - 1) * limit
    games_list = [game.to_dict() for game in games_query.offset(offset).limit(limit).all()]
    
    return jsonify({
        'games': games_list,
        'pagination': {
            'page': page,
            'limit': limit,
            'total': total,
            'totalPages': total_pages
        }
    })

@games_bp.route('/api/games/<int:id>', methods=['GET'])
def get_game(id: int) -> tuple[Response, int] | Response:
    # Use the base query and add filter for specific game
    game_query = get_games_base_query().filter(Game.id == id).first()
    
    # Return 404 if game not found
    if not game_query: 
        return jsonify({"error": "Game not found"}), 404
    
    # Convert the result using the model's to_dict method
    game = game_query.to_dict()
    
    return jsonify(game)
