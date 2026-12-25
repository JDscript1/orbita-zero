extends Node2D

@onready var planet: Node2D = $Planet
@onready var player: Area2D = $Player
@onready var obstacles: Node2D = $Obstacles
@onready var crystals: Node2D = $Crystals
@onready var camera: Camera2D = $Camera2D
@onready var hud: CanvasLayer = $HUD

var center: Vector2 = Vector2(540, 960)
var level_data: Dictionary = {}
var rng := RandomNumberGenerator.new()
var _finished: bool = false

func _ready() -> void:
	center = get_viewport_rect().size / 2.0
	planet.setup(center)
	player.setup(center)
	player.collided.connect(_on_player_collided)
	load_level(GameManager.current_level)

func load_level(id: int) -> void:
	level_data = LevelDatabase.get_level(id)
	if level_data.is_empty():
		level_data = {"id": id, "seed": id * 100, "target_crystals": 5, "obstacle_count": 6}
	rng.seed = int(level_data.get("seed", id))
	GameManager.level_target_crystals = int(level_data.get("target_crystals", 5))
	spawn_obstacles()
	spawn_crystals()

func spawn_obstacles() -> void:
	for c in obstacles.get_children():
		c.queue_free()
	var count := int(level_data.get("obstacle_count", 6))
	for i in range(count):
		var obs := preload("res://scenes/obstacles/obstacle.tscn").instantiate()
		var r := 180.0 if (i % 2 == 0) else 150.0
		var a := (TAU / count) * i + rng.randf_range(-0.3, 0.3)
		obs.setup(center, r, a, 0)
		obs.speed = rng.randf_range(0.5, 1.5)
		obstacles.add_child(obs)

func spawn_crystals() -> void:
	for c in crystals.get_children():
		c.queue_free()
	var count := GameManager.level_target_crystals
	for i in range(count):
		var cry := preload("res://scenes/collectibles/crystal.tscn").instantiate()
		var r := rng.randf_range(150.0, 210.0)
		var a := rng.randf() * TAU
		cry.position = center + Vector2(cos(a), sin(a)) * r
		crystals.add_child(cry)

func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch and event.pressed:
		if GameManager.state == GameManager.State.PLAYING:
			player.switch_orbit()
	elif event is InputEventMouseButton and event.pressed:
		if GameManager.state == GameManager.State.PLAYING:
			player.switch_orbit()

func _process(delta: float) -> void:
	if GameManager.state != GameManager.State.PLAYING:
		return
	camera.follow(center, delta)
	if not _finished and GameManager.crystals_collected >= GameManager.level_target_crystals:
		_finished = true
		GameManager.set_state(GameManager.State.LEVEL_COMPLETE)
		GameManager.level_completed.emit()
		get_tree().change_scene_to_file("res://scenes/ui/level_complete.tscn")

func _on_player_collided() -> void:
	if GameManager.state != GameManager.State.PLAYING or _finished:
		return
	_finished = true
	GameManager.reset_combo()
	GameManager.set_state(GameManager.State.GAME_OVER)
	camera.shake(20.0)
	GameManager.game_over.emit()
	get_tree().change_scene_to_file("res://scenes/ui/game_over.tscn")
