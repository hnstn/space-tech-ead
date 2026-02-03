import { AppBar, Toolbar, Typography, Button, Stack } from "@mui/material";
import HubIcon from "@mui/icons-material/Hub";
import LoginIcon from "@mui/icons-material/Login";
import LogoutIcon from "@mui/icons-material/Logout";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { getUser, logout } from "../app/auth";

export default function Navbar() {
  const user = getUser();
  const nav = useNavigate();

  return (
    <AppBar position="sticky" elevation={0} sx={{ backdropFilter: "blur(10px)" }}>
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <HubIcon />
          <Typography component={RouterLink} to="/" sx={{ color: "inherit", textDecoration: "none", fontWeight: 900 }}>
            Space.Tech EaD
          </Typography>
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center">
          {user ? (
            <>
              <Button component={RouterLink} to="/app" color="inherit" startIcon={<AccountCircleIcon />}>
                Perfil
              </Button>
              <Button
                color="inherit"
                startIcon={<LogoutIcon />}
                onClick={() => {
                  logout();
                  nav("/");
                }}
              >
                Sair
              </Button>
            </>
          ) : (
            <Button component={RouterLink} to="/login" color="inherit" startIcon={<LoginIcon />}>
              Entrar
            </Button>
          )}
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
