from backend.config.config import Database
from backend.util.db import Connection

user_drop_table_sql = f"""
DROP TABLE IF EXISTS `user_profile`;
        """

user_create_sql = f"""
CREATE TABLE `user_profile` (
    `user_id` INT,                          -- 用户标识符：系统中唯一的用户 ID，通常为自增
    `username` VARCHAR(50),                -- 用户名：用于登录的唯一标识
    `email` VARCHAR(100),                  -- 邮箱地址：用户的电子邮件，系统中必须唯一
    `role_id` INT,                         -- 角色标识符：外键，关联到角色表，表示该用户的角色
    PRIMARY KEY (`user_id`),
    FOREIGN KEY (`role_id`) REFERENCES `roles`(`role_id`)
);
    """

user_insert_sql = f"""

INSERT INTO `user_profile` (`user_id`, `username`, `email`, `role_id`) VALUES
(1, 'alice', 'alice@example.com', 1),
(2, 'bob', 'bob@example.com', 2),
(3, 'charlie', 'charlie@example.com', 2),
(4, 'david', 'david@example.com', 3),
(5, 'eva', 'eva@example.com', 1);
"""


role_create_sql = f"""

CREATE TABLE `roles` (
    `role_id` INT PRIMARY KEY,              -- 角色唯一标识符
    `role_name` VARCHAR(50) NOT NULL        -- 角色名称
);

"""

role_drop_sql = f"""
DROP TABLE IF EXISTS `roles`;

"""

role_insert_sql = f"""

INSERT INTO `roles` (`role_id`, `role_name`) VALUES
(1, 'admin'),
(2, 'user'),
(3, 'guest');

"""


def test_connection_to_sqlite():

    params = Database(type='sqlite', db_name='sqlite.db')

    conn = Connection(params)

    r = conn.exec(user_drop_table_sql)
    r = conn.exec(user_create_sql)
    r = conn.exec(user_insert_sql)

    r = conn.exec(role_drop_sql)
    r = conn.exec(role_create_sql)
    r = conn.exec(role_insert_sql)

    sql = f"""
        select * from user_profile
    """

    r = conn.select(sql)

    print(r)
