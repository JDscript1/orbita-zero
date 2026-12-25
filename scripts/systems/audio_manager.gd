extends Node

var music_enabled: bool = true
var sfx_enabled: bool = true

func play_sfx(_name: String) -> void:
	if not sfx_enabled:
		return

func play_music(_name: String) -> void:
	if not music_enabled:
		return

func set_music(enabled: bool) -> void:
	music_enabled = enabled

func set_sfx(enabled: bool) -> void:
	sfx_enabled = enabled
