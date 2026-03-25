"use client";

import { useState, useMemo } from "react";
import {
  Box,
  IconButton,
  InputAdornment,
  LinearProgress,
  TextField,
  TextFieldProps,
  Typography,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import { useField } from "formik";

interface PasswordRule {
  label: string;
  test: (val: string) => boolean;
}

const PASSWORD_RULES: PasswordRule[] = [
  { label: "At least 8 characters", test: (v) => v.length >= 8 },
  { label: "One uppercase letter (A-Z)", test: (v) => /[A-Z]/.test(v) },
  { label: "One lowercase letter (a-z)", test: (v) => /[a-z]/.test(v) },
  { label: "One number (0-9)", test: (v) => /[0-9]/.test(v) },
  { label: "One special character (!@#$%^&*)", test: (v) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(v) },
];

function getStrengthLabel(score: number): { label: string; color: string } {
  if (score === 0) return { label: "", color: "#e2e8f0" };
  if (score <= 1) return { label: "Very Weak", color: "#ef4444" };
  if (score <= 2) return { label: "Weak", color: "#f97316" };
  if (score <= 3) return { label: "Fair", color: "#eab308" };
  if (score <= 4) return { label: "Strong", color: "#22c55e" };
  return { label: "Very Strong", color: "#16a34a" };
}

interface PasswordFieldProps extends Omit<TextFieldProps, "name"> {
  name: string;
  showStrength?: boolean;
}

export default function PasswordField({ name, showStrength = false, ...props }: PasswordFieldProps) {
  const [field, meta] = useField(name);
  const [showPassword, setShowPassword] = useState(false);

  const value = field.value || "";

  const ruleResults = useMemo(
    () => PASSWORD_RULES.map((rule) => ({ ...rule, passed: rule.test(value) })),
    [value]
  );

  const score = ruleResults.filter((r) => r.passed).length;
  const strength = getStrengthLabel(score);
  const progressValue = (score / PASSWORD_RULES.length) * 100;

  return (
    <Box>
      <TextField
        {...field}
        {...props}
        type={showPassword ? "text" : "password"}
        autoComplete="current-password"
        error={meta.touched && Boolean(meta.error)}
        helperText={meta.touched && meta.error}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowPassword(!showPassword)}
                edge="end"
                size="small"
                tabIndex={-1}
              >
                {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      {showStrength && value.length > 0 && (
        <Box mt={1.5}>
          {/* Strength bar */}
          <Box display="flex" alignItems="center" gap={1} mb={1}>
            <LinearProgress
              variant="determinate"
              value={progressValue}
              sx={{
                flex: 1,
                height: 6,
                borderRadius: 3,
                backgroundColor: "#e2e8f0",
                "& .MuiLinearProgress-bar": {
                  borderRadius: 3,
                  backgroundColor: strength.color,
                  transition: "transform 0.3s ease, background-color 0.3s ease",
                },
              }}
            />
            <Typography
              variant="caption"
              fontWeight={600}
              sx={{ color: strength.color, minWidth: 80, textAlign: "right" }}
            >
              {strength.label}
            </Typography>
          </Box>

          {/* Password rules checklist */}
          <Box display="flex" flexDirection="column" gap={0.5}>
            {ruleResults.map((rule) => (
              <Box key={rule.label} display="flex" alignItems="center" gap={0.75}>
                {rule.passed ? (
                  <CheckCircleIcon sx={{ fontSize: 16, color: "#22c55e" }} />
                ) : (
                  <CancelIcon sx={{ fontSize: 16, color: "#cbd5e1" }} />
                )}
                <Typography
                  variant="caption"
                  sx={{
                    color: rule.passed ? "#22c55e" : "#94a3b8",
                    fontWeight: rule.passed ? 500 : 400,
                    transition: "color 0.2s ease",
                  }}
                >
                  {rule.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
}
