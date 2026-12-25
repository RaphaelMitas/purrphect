from alley import alley_back, alley_front
from galaxy import galaxy_back, galaxy_front
from hall import hall_back, hall_front
from living_room import living_room_back, living_room_front
from moon import moon_back, moon_front
from rooftop import rooftop_back, rooftop_front
from scene import CENTRE, HEIGHT, SEAT, VIEW_BOTTOM, WIDTH

PLACES = {
    "alley": (alley_back, alley_front),
    "livingRoom": (living_room_back, living_room_front),
    "rooftop": (rooftop_back, rooftop_front),
    "hall": (hall_back, hall_front),
    "moon": (moon_back, moon_front),
    "galaxy": (galaxy_back, galaxy_front),
}


def lane(side, y, stop):
    sign = -1 if side == "left" else 1
    return {"side": side, "y": y, "from": sign * 88, "stop": sign * stop}


def layout():
    place = {
        "cat": {"small": {"x": 0, "y": SEAT}, "large": {"x": 0, "y": SEAT + 20}},
        "ground": SEAT + 19,
        "lanes": {
            "small": [lane("left", SEAT + 27, 35), lane("right", SEAT + 27, 35)],
            "large": [
                lane("left", SEAT + 29, 50),
                lane("right", SEAT + 29, 50),
                lane("left", SEAT + 34, 14),
            ],
        },
    }
    return {
        "width": WIDTH,
        "height": HEIGHT,
        "originX": CENTRE,
        "viewBottom": VIEW_BOTTOM,
        "camera": {"small": 4, "large": 3},
        "places": {name: place for name in PLACES},
    }
