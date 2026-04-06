import { useMemo, useRef, useState } from "react";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import UploadRoundedIcon from "@mui/icons-material/UploadRounded";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";

import FormTextField from "../../../components/forms/FormTextField";
import {
  schoolLogoAcceptedTypes,
  schoolLogoMaxFileSize,
} from "../schoolProfileHelpers";

const fileReaderToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(`${reader.result ?? ""}`);
    reader.onerror = () => reject(new Error("Unable to read the selected image."));
    reader.readAsDataURL(file);
  });

const LogoUploadField = ({ value, error, onChange }) => {
  const inputRef = useRef(null);
  const [uploadError, setUploadError] = useState("");

  const previewSource = value?.trim() ? value : "";
  const manualUrlValue = useMemo(
    () => (previewSource.startsWith("data:") ? "" : previewSource),
    [previewSource],
  );

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!schoolLogoAcceptedTypes.includes(file.type)) {
      setUploadError("Please choose a PNG, JPG, WEBP, or SVG image.");
      event.target.value = "";
      return;
    }

    if (file.size > schoolLogoMaxFileSize) {
      setUploadError("Logo image must be 512 KB or smaller.");
      event.target.value = "";
      return;
    }

    try {
      const dataUrl = await fileReaderToDataUrl(file);
      onChange(dataUrl);
      setUploadError("");
    } catch (fileError) {
      setUploadError(fileError.message);
    } finally {
      event.target.value = "";
    }
  };

  return (
    <Stack spacing={1.5}>
      <input
        ref={inputRef}
        type="file"
        accept={schoolLogoAcceptedTypes.join(",")}
        hidden
        onChange={handleFileChange}
      />
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          borderStyle: "dashed",
          borderColor: error || uploadError ? "error.main" : "divider",
          bgcolor: "background.paper",
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          alignItems={{ xs: "flex-start", md: "center" }}
        >
          <Box
            sx={{
              width: 92,
              height: 92,
              borderRadius: 4,
              overflow: "hidden",
              bgcolor: "rgba(14, 32, 88, 0.05)",
              display: "grid",
              placeItems: "center",
              border: "1px solid rgba(14, 32, 88, 0.08)",
              flexShrink: 0,
            }}
          >
            {previewSource ? (
              <Box
                component="img"
                src={previewSource}
                alt="School logo preview"
                sx={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  bgcolor: "common.white",
                }}
              />
            ) : (
              <ImageRoundedIcon color="action" />
            )}
          </Box>

          <Stack spacing={1} sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1">School logo</Typography>
            <Typography variant="body2" color="text.secondary">
              Upload a square school logo or paste a hosted logo URL. Supported
              formats: PNG, JPG, WEBP, SVG up to 512 KB.
            </Typography>
            <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
              <Button
                variant="outlined"
                startIcon={<UploadRoundedIcon />}
                onClick={() => inputRef.current?.click()}
              >
                Upload logo
              </Button>
              {previewSource ? (
                <Button
                  variant="text"
                  color="error"
                  startIcon={<DeleteOutlineRoundedIcon />}
                  onClick={() => {
                    onChange("");
                    setUploadError("");
                  }}
                >
                  Remove
                </Button>
              ) : null}
            </Stack>
          </Stack>
        </Stack>
      </Paper>

      <FormTextField
        label="Logo URL"
        placeholder="https://example.com/logo.png"
        value={manualUrlValue}
        onChange={(event) => {
          onChange(event.target.value);
          setUploadError("");
        }}
        error={Boolean(error) || Boolean(uploadError)}
        helperText={error || uploadError || " "}
      />
    </Stack>
  );
};

export default LogoUploadField;
