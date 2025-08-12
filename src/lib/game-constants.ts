// Board dimensions
export const BOARD_WIDTH = 800;
export const BOARD_HEIGHT = 600;

// Player settings
export const PLAYER_WIDTH = 48;
export const PLAYER_HEIGHT = 32;
export const PLAYER_Y_POSITION = BOARD_HEIGHT - 60;
export const PLAYER_SPEED = 6;
export const PLAYER_HIT_TIMEOUT = 120; // in game ticks

// Laser settings
export const LASER_WIDTH = 4;
export const LASER_HEIGHT = 20;
export const LASER_SPEED = 10;
export const MAX_PLAYER_LASERS = 2;

// Alien settings
export const ALIEN_WIDTH = 36;
export const ALIEN_HEIGHT = 27;
export const ALIEN_ROWS = 5;
export const ALIEN_COLS = 11;
export const ALIEN_SPACING = 15;
export const ALIEN_X_OFFSET = 60;
export const ALIEN_Y_OFFSET = 50;
export const ALIEN_MOVE_SPEED = 0.5;
export const ALIEN_DROP_SPEED = 15;
export const ALIEN_FIRE_RATE = 0.005; // Base probability per tick

// Shield settings
export const SHIELD_WIDTH = 88;
export const SHIELD_HEIGHT = 66;
export const SHIELD_Y_POSITION = PLAYER_Y_POSITION - 100;
export const SHIELD_GRID_WIDTH = 11;
export const SHIELD_GRID_HEIGHT = 9;
export const SHIELD_PIXEL_SIZE = SHIELD_WIDTH / SHIELD_GRID_WIDTH;
export const SHIELD_PIXEL_HEALTH = 4;

// Explosion settings
export const EXPLOSION_DURATION = 15; // in game ticks
