extends Node

signal score_changed(new_score: int)
signal combo_changed(new_combo: int)
signal game_over
signal level_completed

enum State { MENU, PLAYING, PAUSED, GAME_OVER, LEVEL_COMPLETE }

var state: State = State.MENU
var score: int = 0
var combo: int = 0
var current_level: int = 1
var crystals_collected: int = 0
var level_target_crystals: int = 0

func reset_run() -> void:
	score = 0
	combo = 0
	crystals_collected = 0
	score_changed.emit(score)
	combo_changed.emit(combo)

func add_score(points: int) -> void:
	score += points * max(1, combo)
	score_changed.emit(score)

func add_combo() -> void:
	combo += 1
	combo_changed.emit(combo)

func reset_combo() -> void:
	combo = 0
	combo_changed.emit(combo)

func set_state(new_state: State) -> void:
	state = new_state

func start_level(level_id: int) -> void:
	current_level = level_id
	reset_run()
	set_state(State.PLAYING)
