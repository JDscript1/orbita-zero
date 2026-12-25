extends Area2D

enum Type { BASIC, MOVING, ENERGY_GATE, DANGER }

var obstacle_type: Type = Type.BASIC
var speed: float = 0.0
var radius: float = 0.0
var angle: float = 0.0
var planet_center: Vector2 = Vector2.ZERO
var orbit_radius: float = 180.0
var direction: int = 1

func _ready() -> void:
	add_to_group("obstacles")

func setup(center: Vector2, r: float, a: float, t: Type) -> void:
	planet_center = center
	orbit_radius = r
	angle = a
	obstacle_type = t
	position = center + Vector2(cos(a), sin(a)) * r

func _process(delta: float) -> void:
	if obstacle_type == Type.MOVING:
		angle += speed * delta * direction
		position = planet_center + Vector2(cos(angle), sin(angle)) * orbit_radius
		rotation = angle
