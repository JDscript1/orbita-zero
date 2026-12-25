extends Area2D

enum Rarity { COMMON, RARE, EPIC }

var rarity: Rarity = Rarity.COMMON
var value: int = 10

func _ready() -> void:
	add_to_group("crystals")

func setup(r: Rarity) -> void:
	rarity = r
	match r:
		Rarity.COMMON:
			value = 10
		Rarity.RARE:
			value = 25
		Rarity.EPIC:
			value = 50
