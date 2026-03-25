import pytest

from app.core.validators import validate_password
from app.core.exceptions import BadRequestException


class TestPasswordValidator:
    def test_valid_password(self):
        result = validate_password("Test@Pass1")
        assert result == "Test@Pass1"

    def test_missing_uppercase(self):
        with pytest.raises(BadRequestException):
            validate_password("test@pass1")

    def test_missing_lowercase(self):
        with pytest.raises(BadRequestException):
            validate_password("TEST@PASS1")

    def test_missing_number(self):
        with pytest.raises(BadRequestException):
            validate_password("Test@Passw")

    def test_missing_special(self):
        with pytest.raises(BadRequestException):
            validate_password("TestPass1x")

    def test_too_short(self):
        with pytest.raises(BadRequestException):
            validate_password("T@p1")

    def test_multiple_errors(self):
        with pytest.raises(BadRequestException):
            validate_password("abc")
