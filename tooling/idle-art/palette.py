RAMPS = {
    "pink": ("#7A1F5C", "#D8437F", "#FF6F9F", "#FF9DB0", "#FFD3CF"),
    "mint": ("#17505F", "#2F9C94", "#5FCFAE", "#9BEBBE", "#DDFBD8"),
    "butter": ("#8A4324", "#E29A3A", "#FFD36B", "#FFEBA3", "#FFFBE0"),
    "orange": ("#7A2E3A", "#D9663F", "#F79552", "#FFBE7A", "#FFE3B0"),
    "toast": ("#5E2B3C", "#B8623F", "#DE9355", "#F5BE80", "#FFE3B8"),
    "plum": ("#1D1236", "#3D2A62", "#5A4189", "#8466B4", "#B79AD6"),
    "cream": ("#80536C", "#E5C3BF", "#FFF1E2", "#FFFBF2", "#FFFFFF"),
    "lavender": ("#3F2F80", "#7A66D6", "#A58CFF", "#CDBBFF", "#EFE6FF"),
    "brown": ("#3A1D33", "#6B3A48", "#95574F", "#C0876A", "#E3B993"),
    "sky": ("#1F3F7A", "#3F7FCB", "#5DB7F0", "#9ADDFB", "#DDF6FF"),
    "steel": ("#3B3557", "#7C7A9C", "#B4B4CC", "#E0E0EE", "#FFFFFF"),
    "skin": ("#6B3A48", "#C98870", "#EDB592", "#FAD3B0", "#FFE9D2"),
    "card": ("#5A3344", "#A0654F", "#C98F63", "#E3B583", "#F5D9AC"),
    "ink": ("#3C2A30", "#3C2A30", "#3C2A30", "#7B6069", "#FFF7F2"),
}

DUSK = ("#140C28", "#21143F", "#331D59", "#4C2974", "#6E398E", "#9A4FA3", "#D07AAE", "#F5B6B0")
ROOM = ("#2F1833", "#4A2647", "#6B365C", "#8E4C70", "#B56A82", "#D9939A", "#F2C0B0", "#FFE3D0")
TEAL = ("#0C1830", "#122B47", "#19425F", "#246079", "#3C8593", "#6DB3AC", "#A9DBC4", "#DDF5DE")
HALL = ("#241030", "#3E1945", "#602558", "#8A3966", "#B85672", "#DE8480", "#F6B698", "#FFE0BC")

PAGE = "#FFF7F2"
WHITE = "#FFFFFF"


def rgb(color):
    return tuple(int(color[i : i + 2], 16) for i in (1, 3, 5))
