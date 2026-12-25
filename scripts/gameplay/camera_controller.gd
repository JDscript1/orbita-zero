extends Camera2D

var target_zoom: Vector2 = Vector2.ONE
var shake_amount: float = 0.0
var default_zoom: Vector2 = Vector2(1.0, 1.0)

func _ready() -> void:
	zoom = default_zoom

func follow(target: Vector2, delta: float) -> void:
	position = position.lerp(target, 6.0 * delta)

func shake(amount: float) -> void:
	shake_amount = max(shake_amount, amount)

func _process(delta: float) -> void:
	if shake_amount > 0.0:
		offset = Vector2(randf_range(-1,1), randf_range(-1,1)) * shake_amount
		shake_amount = lerp(shake_amount, 0.0, 8.0 * delta)
		if shake_amount < 0.01:
			shake_amount = 0.0
			offset = Vector2.ZERO
	else:
		offset = Vector2.ZERO
	zoom = zoom.lerp(target_zoom, 4.0 * delta)
