extends Control

func _on_retry_pressed() -> void:
	GameManager.start_level(GameManager.current_level)
	get_tree().change_scene_to_file("res://scenes/gameplay/gameplay.tscn")

func _on_menu_pressed() -> void:
	get_tree().change_scene_to_file("res://scenes/main/main_menu.tscn")
