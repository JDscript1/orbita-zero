extends Node

var levels: Array = []

func _ready() -> void:
	load_all()

func load_all() -> void:
	levels.clear()
	for i in range(1, 16):
		var path := "res://data/levels/level_%02d.json" % i
		if not FileAccess.file_exists(path):
			continue
		var f := FileAccess.open(path, FileAccess.READ)
		if f == null:
			continue
		var text := f.get_as_text()
		f.close()
		var parsed = JSON.parse_string(text)
		if typeof(parsed) == TYPE_DICTIONARY:
			levels.append(parsed)

func get_level(id: int) -> Dictionary:
	for lvl in levels:
		if int(lvl.get("id", 0)) == id:
			return lvl
	return {}

func level_count() -> int:
	return levels.size()
