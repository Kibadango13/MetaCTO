import pytest

from app.modules.users.model import RoleEnum, ROLE_PERMISSIONS, User
from app.core.security import hash_password


class TestRolePermissions:
    def test_user_role_has_basic_permissions(self):
        user = User(
            id=1, email="t@t.com", username="t", hashed_password="x", role=RoleEnum.USER
        )
        assert user.has_permission("feature:create")
        assert user.has_permission("feature:read")
        assert user.has_permission("feature:vote")
        assert user.has_permission("comment:create")
        assert user.has_permission("user:read_own")
        assert user.has_permission("user:update_own")

    def test_user_role_cannot_admin(self):
        user = User(
            id=1, email="t@t.com", username="t", hashed_password="x", role=RoleEnum.USER
        )
        assert not user.has_permission("feature:update_any")
        assert not user.has_permission("feature:delete_any")
        assert not user.has_permission("feature:update_status")
        assert not user.has_permission("user:read_any")
        assert not user.has_permission("user:deactivate")

    def test_admin_role_has_all_permissions(self):
        admin = User(
            id=1, email="t@t.com", username="t", hashed_password="x", role=RoleEnum.ADMIN
        )
        assert admin.has_permission("feature:update_any")
        assert admin.has_permission("feature:delete_any")
        assert admin.has_permission("feature:update_status")
        assert admin.has_permission("user:read_any")
        assert admin.has_permission("comment:delete_any")

    def test_has_any_permission(self):
        user = User(
            id=1, email="t@t.com", username="t", hashed_password="x", role=RoleEnum.USER
        )
        assert user.has_any_permission("feature:create", "feature:delete_any")
        assert not user.has_any_permission("feature:update_any", "feature:delete_any")

    def test_role_permissions_dict_complete(self):
        """Every role should be defined in ROLE_PERMISSIONS."""
        for role in RoleEnum:
            assert role in ROLE_PERMISSIONS
            assert len(ROLE_PERMISSIONS[role]) > 0
