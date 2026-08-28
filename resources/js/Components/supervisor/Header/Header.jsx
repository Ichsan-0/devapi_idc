import React from "react";

import Dropdown from "@/Components/Dropdown";
import { deepOrange } from "@mui/material/colors";
import {
    Avatar,
    Box,
    IconButton,
    Menu,
    MenuItem,
    Tooltip,
    Typography,
} from "@mui/material";
import { router, usePage } from "@inertiajs/react";

const settings = ["Profile", "Logout"];

const Header = () => {
    const { auth } = usePage().props;
    const user = auth.user;
    const [anchorElUser, setAnchorElUser] = React.useState(null);

    const handleOpenUserMenu = (event) => {
        setAnchorElUser(event.currentTarget);
    };
    const handleCloseUserMenu = (e, value) => {
        setAnchorElUser(null);
        if (value === 0) {
        } else if (value === 1) {
            router.post("/logout");
        }
    };

    // Get initials for Avatar
    const getInitials = (name) => {
        if (!name) return "U";
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .substring(0, 2);
    };

    return (
        <header className="header flex bg-white py-2 z-[100] w-full sticky top-0 shadow-md px-5">
            <div className="flex-grow"></div>
            <Box sx={{ flexGrow: 0, display: "flex", alignItems: "center", gap: 2 }}>
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: 600,
                        color: "text.primary",
                        display: { xs: "none", sm: "block" },
                    }}
                >
                    {user.name}
                </Typography>
                <Tooltip title="Open settings">
                    <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                        <Avatar sx={{ bgcolor: deepOrange[500] }}>
                            {getInitials(user.name)}
                        </Avatar>
                    </IconButton>
                </Tooltip>
                <Menu
                    sx={{ mt: "45px" }}
                    id="menu-appbar"
                    anchorEl={anchorElUser}
                    anchorOrigin={{
                        vertical: "top",
                        horizontal: "right",
                    }}
                    keepMounted
                    transformOrigin={{
                        vertical: "top",
                        horizontal: "right",
                    }}
                    open={Boolean(anchorElUser)}
                    onClose={handleCloseUserMenu}
                >
                    {settings.map((setting, index) => (
                        <MenuItem
                            key={setting}
                            onClick={(e) => {
                                handleCloseUserMenu(e, index);
                            }}
                        >
                            <Typography textAlign="center">
                                {setting}
                            </Typography>
                        </MenuItem>
                    ))}
                </Menu>
            </Box>
        </header>
    );
};

export default Header;
