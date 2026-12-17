"""The sides of a battle's card, in a plan's `battles.yaml` or `battles/<battle id>.yaml` and in a `battle.yaml`. A side
that armies of several states made up names each under `forces`, with a side's own fields:

    sides:
      - name: Allies
        family: britain                # `color` on the card; that of its first force
        commanders: [Ferdinand Foch]   # who led the whole camp, or []
        forces:
          - { name: British Fourth Army, family: britain, commanders: [Henry Rawlinson] }
          - { name: French First Army, family: france, commanders: [Marie-Eugène Debeney] }
"""


def mappings(value):
    """(place, mapping) for each mapping of a list, and nothing for any other value."""
    return [(i, one) for i, one in enumerate(value) if isinstance(one, dict)] if isinstance(value, list) else []


def forces(side):
    """The forces of a side with their places: nothing for a side that fought alone."""
    return mappings(side.get("forces")) if isinstance(side, dict) else []


def parties(sides):
    """(key, party) for each side and, after it, each of its forces. The key is the one harita gives its strings in a
    catalogue, after `battle.`: `sides.0`, `sides.0.forces.1`."""
    for i, side in mappings(sides):
        yield f"sides.{i}", side
        for j, force in forces(side):
            yield f"sides.{i}.forces.{j}", force
