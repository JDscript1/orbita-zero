extends Control

func _ready() -> void:
	SaveSystem.unlock_level(GameManager.current_level + 1)
	SaveSystem.set_high_score(GameManager.current_level, GameManager.score)

func _on_next_pressed() -> void:
	if GameManager.current_level < 15:
		GameManager.start_level(GameManager.current_level + 1)
		get_tree().change_scene_to_file("res://scenes/gameplay/gameplay.tscn")
	else:
		get_tree().change_scene_to_file("res://scenes/main/main_menu.tscn")

func _on_menu_pressed() -> void:
	get_tree().change_scene_to_file("res://scenes/main/main_menu.tscn")
