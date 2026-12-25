extends CanvasLayer

@onready var score_label: Label = $ScoreLabel
@onready var combo_label: Label = $ComboLabel

func _ready() -> void:
	GameManager.score_changed.connect(func(v): score_label.text = str(v))
	GameManager.combo_changed.connect(func(v): combo_label.text = "x%d" % v)
