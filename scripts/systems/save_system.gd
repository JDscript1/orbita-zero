extends Node

const SAVE_PATH := "user://save_data.cfg"

var data: Dictionary = {
	"unlocked_levels": 1,
	"high_scores": {},
	"settings": {"music": true, "sfx": true, "vibration": true}
}

func _ready() -> void:
	load_data()

func load_data() -> void:
	var cfg := ConfigFile.new()
	var err := cfg.load(SAVE_PATH)
	if err != OK:
		return
	for key in data.keys():
		if cfg.has_section_key("save", key):
			data[key] = cfg.get_value("save", key, data[key])
	if typeof(data.get("unlocked_levels", 1)) != TYPE_INT:
		data["unlocked_levels"] = 1
	if not data.has("high_scores") or typeof(data["high_scores"]) != TYPE_DICTIONARY:
		data["high_scores"] = {}

func save_data() -> void:
	var cfg := ConfigFile.new()
	for key in data.keys():
		cfg.set_value("save", key, data[key])
	cfg.save(SAVE_PATH)

func unlock_level(level_id: int) -> void:
	if level_id > data["unlocked_levels"]:
		data["unlocked_levels"] = level_id
		save_data()

func set_high_score(level_id: int, score: int) -> void:
	var hs: Dictionary = data["high_scores"]
	if not hs.has(str(level_id)) or score > int(hs[str(level_id)]):
		hs[str(level_id)] = score
		save_data()

func is_level_unlocked(level_id: int) -> bool:
	return level_id <= int(data["unlocked_levels"])
