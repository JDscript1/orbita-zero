extends Control

@onready var grid: GridContainer = $Grid

func _ready() -> void:
	for i in range(1, 16):
		var btn := Button.new()
		btn.text = str(i)
		btn.custom_minimum_size = Vector2(96, 96)
		btn.disabled = not SaveSystem.is_level_unlocked(i)
		var id := i
		btn.pressed.connect(func(): _start_level(id))
		grid.add_child(btn)

func _start_level(id: int) -> void:
	GameManager.start_level(id)
	get_tree().change_scene_to_file("res://scenes/gameplay/gameplay.tscn")
