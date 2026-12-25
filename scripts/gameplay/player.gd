extends Area2D

signal orbit_changed(new_radius: float)
signal collided

const INNER_RADIUS := 145.0
const OUTER_RADIUS := 215.0
const PLAYER_RADIUS := 12.0
const BASE_ANGULAR_SPEED := 2.0
const MAX_ANGULAR_SPEED := 4.5
const TRANSITION_TIME := 0.15

var planet_center: Vector2 = Vector2.ZERO
var angle: float = 0.0
var current_radius: float = INNER_RADIUS
var target_radius: float = INNER_RADIUS
var transition_progress: float = 1.0
var transition_start_radius: float = INNER_RADIUS
var angular_speed: float = BASE_ANGULAR_SPEED
var is_transitioning: bool = false

@onready var sprite: Sprite2D = $Sprite2D
@onready var glow: Sprite2D = $Glow

func _ready() -> void:
	area_entered.connect(_on_area_entered)
	position = planet_center + Vector2(current_radius, 0)

func setup(center: Vector2) -> void:
	planet_center = center
	angle = 0.0
	current_radius = INNER_RADIUS
	target_radius = INNER_RADIUS
	position = center + Vector2(current_radius, 0)

func switch_orbit() -> void:
	if is_transitioning:
		return
	is_transitioning = true
	transition_progress = 0.0
	transition_start_radius = current_radius
	if current_radius < (INNER_RADIUS + OUTER_RADIUS) / 2.0:
		target_radius = OUTER_RADIUS
	else:
		target_radius = INNER_RADIUS
	angular_speed = min(angular_speed + 0.3, MAX_ANGULAR_SPEED)

func _process(delta: float) -> void:
	angle += angular_speed * delta
	if angle > TAU:
		angle -= TAU
	if is_transitioning:
		transition_progress += delta / TRANSITION_TIME
		if transition_progress >= 1.0:
			transition_progress = 1.0
			is_transitioning = false
			current_radius = target_radius
		else:
			var t := transition_progress
			var eased := t * t * (3.0 - 2.0 * t)
			current_radius = lerp(transition_start_radius, target_radius, eased)
	position = planet_center + Vector2(cos(angle), sin(angle)) * current_radius
	rotation = angle + PI / 2.0
	orbit_changed.emit(current_radius)

func _on_area_entered(area: Area2D) -> void:
	if area.is_in_group("obstacles"):
		collided.emit()
	elif area.is_in_group("crystals"):
		area.queue_free()
		GameManager.crystals_collected += 1
		GameManager.add_score(10)
		GameManager.add_combo()
