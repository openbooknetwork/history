"""The cover of a story: `story.yaml` names one, and it is an image the story has."""

from story.imagelist import cover_lack


def story_with(tmp_path, cover=None, images=()):
    story = tmp_path / "a-story"
    story.mkdir()
    (story / "story.yaml").write_text("id: a-story\n" + (f"cover: {cover}\n" if cover else ""))
    for image in images:
        folder = story / "shared" / "images" / image
        folder.mkdir(parents=True)
        (folder / "image.yaml").write_text("caption: a picture\n")
    return story


def test_a_story_with_no_cover_lacks_one(tmp_path):
    assert cover_lack(story_with(tmp_path, images=["a-painting-1a2b3c"])) == "story.yaml names no cover"


def test_a_cover_that_is_no_image_of_the_story_is_said_by_name(tmp_path):
    lack = cover_lack(story_with(tmp_path, cover="a-map-000000", images=["a-painting-1a2b3c"]))
    assert "a-map-000000" in lack


def test_a_cover_among_the_storys_images_lacks_nothing(tmp_path):
    assert cover_lack(story_with(tmp_path, cover="a-painting-1a2b3c", images=["a-painting-1a2b3c"])) is None


def test_a_story_file_that_does_not_parse_lacks_a_cover(tmp_path):
    story = story_with(tmp_path)
    (story / "story.yaml").write_text("- a list\n- not a mapping\n")
    assert cover_lack(story) == "story.yaml names no cover"
