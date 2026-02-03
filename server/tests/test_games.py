import unittest
import json
from typing import Dict, Any
from flask import Flask, Response
from models import Game, Publisher, Category, db
from routes.games import games_bp

class TestGamesRoutes(unittest.TestCase):
    # Test data as complete objects
    TEST_DATA: Dict[str, Any] = {
        "publishers": [
            {"name": "DevGames Inc"},
            {"name": "Scrum Masters"}
        ],
        "categories": [
            {"name": "Strategy"},
            {"name": "Card Game"}
        ],
        "games": [
            {
                "title": "Pipeline Panic",
                "description": "Build your DevOps pipeline before chaos ensues",
                "publisher_index": 0,
                "category_index": 0,
                "star_rating": 4.5
            },
            {
                "title": "Agile Adventures",
                "description": "Navigate your team through sprints and releases",
                "publisher_index": 1,
                "category_index": 1,
                "star_rating": 4.2
            }
        ]
    }
    
    # API paths
    GAMES_API_PATH: str = '/api/games'

    def setUp(self) -> None:
        """Set up test database and seed data"""
        # Create a fresh Flask app for testing
        self.app = Flask(__name__)
        self.app.config['TESTING'] = True
        self.app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
        self.app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
        
        # Register the games blueprint
        self.app.register_blueprint(games_bp)
        
        # Initialize the test client
        self.client = self.app.test_client()
        
        # Initialize in-memory database for testing
        db.init_app(self.app)
        
        # Create tables and seed data
        with self.app.app_context():
            db.create_all()
            self._seed_test_data()

    def tearDown(self) -> None:
        """Clean up test database and ensure proper connection closure"""
        with self.app.app_context():
            db.session.remove()
            db.drop_all()
            db.engine.dispose()

    def _seed_test_data(self) -> None:
        """Helper method to seed test data"""
        # Create test publishers
        publishers = [
            Publisher(**publisher_data) for publisher_data in self.TEST_DATA["publishers"]
        ]
        db.session.add_all(publishers)
        
        # Create test categories
        categories = [
            Category(**category_data) for category_data in self.TEST_DATA["categories"]
        ]
        db.session.add_all(categories)
        
        # Commit to get IDs
        db.session.commit()
        
        # Create test games
        games = []
        for game_data in self.TEST_DATA["games"]:
            game_dict = game_data.copy()
            publisher_index = game_dict.pop("publisher_index")
            category_index = game_dict.pop("category_index")
            
            games.append(Game(
                **game_dict,
                publisher=publishers[publisher_index],
                category=categories[category_index]
            ))
            
        db.session.add_all(games)
        db.session.commit()

    def _get_response_data(self, response: Response) -> Any:
        """Helper method to parse response data"""
        return json.loads(response.data)

    def test_get_games_success(self) -> None:
        """Test successful retrieval of multiple games"""
        # Act
        response = self.client.get(self.GAMES_API_PATH)
        data = self._get_response_data(response)
        
        # Assert
        self.assertEqual(response.status_code, 200)
        self.assertIn('games', data)
        self.assertIn('pagination', data)
        self.assertEqual(len(data['games']), len(self.TEST_DATA["games"]))
        
        # Verify all games using loop instead of manual testing
        for i, game_data in enumerate(data['games']):
            test_game = self.TEST_DATA["games"][i]
            test_publisher = self.TEST_DATA["publishers"][test_game["publisher_index"]]
            test_category = self.TEST_DATA["categories"][test_game["category_index"]]
            
            self.assertEqual(game_data['title'], test_game["title"])
            self.assertEqual(game_data['publisher']['name'], test_publisher["name"])
            self.assertEqual(game_data['category']['name'], test_category["name"])
            self.assertEqual(game_data['starRating'], test_game["star_rating"])

    def test_get_games_structure(self) -> None:
        """Test the response structure for games"""
        # Act
        response = self.client.get(self.GAMES_API_PATH)
        data = self._get_response_data(response)
        
        # Assert
        self.assertEqual(response.status_code, 200)
        self.assertIn('games', data)
        self.assertIn('pagination', data)
        self.assertIsInstance(data['games'], list)
        self.assertEqual(len(data['games']), len(self.TEST_DATA["games"]))
        
        required_fields = ['id', 'title', 'description', 'publisher', 'category', 'starRating']
        for field in required_fields:
            self.assertIn(field, data['games'][0])
        
        # Verify pagination structure
        pagination = data['pagination']
        self.assertIn('page', pagination)
        self.assertIn('limit', pagination)
        self.assertIn('total', pagination)
        self.assertIn('totalPages', pagination)

    def test_get_game_by_id_success(self) -> None:
        """Test successful retrieval of a single game by ID"""
        # Get the first game's ID from the list endpoint
        response = self.client.get(self.GAMES_API_PATH)
        data = self._get_response_data(response)
        game_id = data['games'][0]['id']
        
        # Act
        response = self.client.get(f'{self.GAMES_API_PATH}/{game_id}')
        game_data = self._get_response_data(response)
        
        # Assert
        first_game = self.TEST_DATA["games"][0]
        first_publisher = self.TEST_DATA["publishers"][first_game["publisher_index"]]
        
        self.assertEqual(response.status_code, 200)
        self.assertEqual(game_data['title'], first_game["title"])
        self.assertEqual(game_data['publisher']['name'], first_publisher["name"])
        
    def test_get_game_by_id_not_found(self) -> None:
        """Test retrieval of a non-existent game by ID"""
        # Act
        response = self.client.get(f'{self.GAMES_API_PATH}/999')
        data = self._get_response_data(response)
        
        # Assert
        self.assertEqual(response.status_code, 404)
        self.assertEqual(data['error'], "Game not found")

    def test_get_games_empty_database(self) -> None:
        """Test retrieval of games when database is empty"""
        # Clear all games from the database
        with self.app.app_context():
            db.session.query(Game).delete()
            db.session.commit()
        
        # Act
        response = self.client.get(self.GAMES_API_PATH)
        data = self._get_response_data(response)
        
        # Assert
        self.assertEqual(response.status_code, 200)
        self.assertIn('games', data)
        self.assertIsInstance(data['games'], list)
        self.assertEqual(len(data['games']), 0)
        self.assertEqual(data['pagination']['total'], 0)
        self.assertEqual(data['pagination']['totalPages'], 0)

    def test_get_game_by_invalid_id_type(self) -> None:
        """Test retrieval of a game with invalid ID type"""
        # Act
        response = self.client.get(f'{self.GAMES_API_PATH}/invalid-id')
        
        # Assert
        # Flask should return 404 for routes that don't match the <int:id> pattern
        self.assertEqual(response.status_code, 404)

    def test_get_games_filter_by_category(self) -> None:
        """Test filtering games by category_id."""
        # Get category ID for Strategy
        response = self.client.get(self.GAMES_API_PATH)
        data = self._get_response_data(response)
        strategy_category_id = data['games'][0]['category']['id']
        
        # Act - filter by category
        response = self.client.get(f'{self.GAMES_API_PATH}?category_id={strategy_category_id}')
        data = self._get_response_data(response)
        
        # Assert
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(data['games']), 1)
        self.assertEqual(data['games'][0]['title'], "Pipeline Panic")
        self.assertEqual(data['games'][0]['category']['name'], "Strategy")

    def test_get_games_filter_by_publisher(self) -> None:
        """Test filtering games by publisher_id."""
        # Get publisher ID for Scrum Masters
        response = self.client.get(self.GAMES_API_PATH)
        data = self._get_response_data(response)
        scrum_publisher_id = data['games'][1]['publisher']['id']
        
        # Act - filter by publisher
        response = self.client.get(f'{self.GAMES_API_PATH}?publisher_id={scrum_publisher_id}')
        data = self._get_response_data(response)
        
        # Assert
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(data['games']), 1)
        self.assertEqual(data['games'][0]['title'], "Agile Adventures")
        self.assertEqual(data['games'][0]['publisher']['name'], "Scrum Masters")

    def test_get_games_filter_by_both_category_and_publisher(self) -> None:
        """Test filtering games by both category_id and publisher_id."""
        # Get IDs for Strategy category and DevGames publisher
        response = self.client.get(self.GAMES_API_PATH)
        data = self._get_response_data(response)
        strategy_category_id = data['games'][0]['category']['id']
        devgames_publisher_id = data['games'][0]['publisher']['id']
        
        # Act - filter by both
        response = self.client.get(
            f'{self.GAMES_API_PATH}?category_id={strategy_category_id}&publisher_id={devgames_publisher_id}'
        )
        data = self._get_response_data(response)
        
        # Assert
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(data['games']), 1)
        self.assertEqual(data['games'][0]['title'], "Pipeline Panic")

    def test_get_games_filter_no_matches(self) -> None:
        """Test filtering games with no matching results."""
        # Get category ID for Strategy and publisher ID for Scrum Masters (no match)
        response = self.client.get(self.GAMES_API_PATH)
        data = self._get_response_data(response)
        strategy_category_id = data['games'][0]['category']['id']
        scrum_publisher_id = data['games'][1]['publisher']['id']
        
        # Act - filter with mismatched combination
        response = self.client.get(
            f'{self.GAMES_API_PATH}?category_id={strategy_category_id}&publisher_id={scrum_publisher_id}'
        )
        data = self._get_response_data(response)
        
        # Assert
        self.assertEqual(response.status_code, 200)
        self.assertIsInstance(data['games'], list)
        self.assertEqual(len(data['games']), 0)

    def test_get_games_filter_invalid_category_id(self) -> None:
        """Test filtering games with non-existent category_id."""
        response = self.client.get(f'{self.GAMES_API_PATH}?category_id=999')
        data = self._get_response_data(response)
        
        self.assertEqual(response.status_code, 200)
        self.assertIsInstance(data['games'], list)
        self.assertEqual(len(data['games']), 0)

    def test_get_games_filter_invalid_publisher_id(self) -> None:
        """Test filtering games with non-existent publisher_id."""
        response = self.client.get(f'{self.GAMES_API_PATH}?publisher_id=999')
        data = self._get_response_data(response)
        
        self.assertEqual(response.status_code, 200)
        self.assertIsInstance(data['games'], list)
        self.assertEqual(len(data['games']), 0)

    # Pagination tests
    def test_get_games_default_pagination(self) -> None:
        """Test default pagination returns correct metadata."""
        response = self.client.get(self.GAMES_API_PATH)
        data = self._get_response_data(response)
        
        self.assertEqual(response.status_code, 200)
        pagination = data['pagination']
        self.assertEqual(pagination['page'], 1)
        self.assertEqual(pagination['limit'], 12)
        self.assertEqual(pagination['total'], 2)  # 2 test games
        self.assertEqual(pagination['totalPages'], 1)

    def test_get_games_custom_page_and_limit(self) -> None:
        """Test custom page and limit parameters."""
        response = self.client.get(f'{self.GAMES_API_PATH}?page=1&limit=1')
        data = self._get_response_data(response)
        
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(data['games']), 1)
        pagination = data['pagination']
        self.assertEqual(pagination['page'], 1)
        self.assertEqual(pagination['limit'], 1)
        self.assertEqual(pagination['total'], 2)
        self.assertEqual(pagination['totalPages'], 2)

    def test_get_games_second_page(self) -> None:
        """Test fetching second page of results."""
        response = self.client.get(f'{self.GAMES_API_PATH}?page=2&limit=1')
        data = self._get_response_data(response)
        
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(data['games']), 1)
        pagination = data['pagination']
        self.assertEqual(pagination['page'], 2)
        # Verify it's a different game than page 1
        self.assertEqual(data['games'][0]['title'], "Agile Adventures")

    def test_get_games_page_out_of_range(self) -> None:
        """Test requesting page beyond available data returns empty."""
        response = self.client.get(f'{self.GAMES_API_PATH}?page=999')
        data = self._get_response_data(response)
        
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(data['games']), 0)
        self.assertEqual(data['pagination']['page'], 999)
        self.assertEqual(data['pagination']['total'], 2)

    def test_get_games_pagination_with_filters(self) -> None:
        """Test pagination works correctly with filters applied."""
        # Get category ID for Strategy
        response = self.client.get(self.GAMES_API_PATH)
        data = self._get_response_data(response)
        strategy_category_id = data['games'][0]['category']['id']
        
        # Filter by category with pagination
        response = self.client.get(
            f'{self.GAMES_API_PATH}?category_id={strategy_category_id}&page=1&limit=10'
        )
        data = self._get_response_data(response)
        
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(data['games']), 1)
        pagination = data['pagination']
        self.assertEqual(pagination['total'], 1)  # Only 1 game in Strategy
        self.assertEqual(pagination['totalPages'], 1)

    def test_get_games_invalid_page_defaults_to_1(self) -> None:
        """Test invalid page value defaults to page 1."""
        response = self.client.get(f'{self.GAMES_API_PATH}?page=-5')
        data = self._get_response_data(response)
        
        self.assertEqual(response.status_code, 200)
        self.assertEqual(data['pagination']['page'], 1)

    def test_get_games_limit_caps_at_100(self) -> None:
        """Test limit is capped at maximum value."""
        response = self.client.get(f'{self.GAMES_API_PATH}?limit=500')
        data = self._get_response_data(response)
        
        self.assertEqual(response.status_code, 200)
        self.assertEqual(data['pagination']['limit'], 100)


if __name__ == '__main__':
    unittest.main()