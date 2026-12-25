extends Node2D

@onready var sprite: Sprite2D = $Sprite2D
@onready var glow: Sprite2D = $Glow
@onready var atmosphere: Sprite2D = $Atmosphere

func setup(center: Vector2) -> void:
	position = center
