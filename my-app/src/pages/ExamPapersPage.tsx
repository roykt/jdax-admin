import { Add, DeleteOutlined, EditOutlined, Search } from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import {
  DataGrid,
  GridActionsCellItem,
  type GridColDef,
} from "@mui/x-data-grid";
import { useMemo, useState } from "react";
import {
  EXAM_STAGES,
  EXAM_TYPES,
  PRELIMS_PAPERS,
  type ExamPaper,
  type ExamPaperForm,
  type ExamStage,
  type ExamType,
  type PrelimsPaper,
  useCreateExamPaperMutation,
  useDeleteExamPaperMutation,
  useGetExamPapersQuery,
  useUpdateExamPaperMutation,
} from "../services/examPaperApi";

type FormValues = {
  examType: ExamType | "";
  group: "group-1" | "group-2" | "group-4" | "";
  stage: ExamStage | "";
  paper: PrelimsPaper | "";
  label: string;
  title: string;
  year: string;
  pdfId: string;
};
const emptyForm: FormValues = {
  examType: "",
  group: "",
  stage: "",
  paper: "",
  label: "",
  title: "",
  year: String(new Date().getFullYear()),
  pdfId: "",
};
const label = (value: string) =>
  value === "gs"
    ? "GS"
    : value === "csat"
      ? "CSAT"
      : value === "upsc"
        ? "UPSC"
        : value === "tnpsc"
          ? "TNPSC"
          : value[0].toUpperCase() + value.slice(1);
const errorMessage = (error: unknown) =>
  error &&
  typeof error === "object" &&
  "data" in error &&
  error.data &&
  typeof error.data === "object" &&
  "message" in error.data
    ? String(error.data.message)
    : "Unable to save the exam paper.";

export default function ExamPapersPage() {
  const [form, setForm] = useState<FormValues>(emptyForm);
  const [editing, setEditing] = useState<ExamPaper | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const {
    data: rows = [],
    isLoading,
    error: loadError,
  } = useGetExamPapersQuery();
  const [create, { isLoading: creating }] = useCreateExamPaperMutation();
  const [update, { isLoading: updating }] = useUpdateExamPaperMutation();
  const [remove] = useDeleteExamPaperMutation();
  const saving = creating || updating;
  const close = () => {
    setOpen(false);
    setEditing(null);
    setForm(emptyForm);
    setError("");
  };
  const createOpen = () => {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setOpen(true);
  };
  const editOpen = (row: ExamPaper) => {
    setEditing(row);
    setForm({
      examType: row.examType,
      group: row.group ?? "",
      stage: row.stage,
      paper: row.paper ?? "",
      label: row.label ?? "",
      title: row.title,
      year: String(row.year),
      pdfId: row.pdfId,
    });
    setError("");
    setOpen(true);
  };
  const save = async () => {
    if (
      !form.examType ||
      !form.stage ||
      !form.title.trim() ||
      !form.year ||
      !form.pdfId.trim() ||
      (form.examType === "tnpsc" && !form.group) ||
      (form.examType === "tnpsc" &&
        form.stage === "mains" &&
        !form.label.trim()) ||
      (form.examType === "upsc" && form.stage === "prelims" && !form.paper)
    ) {
      setError(
        "Choose the exam, group or paper where applicable, and enter the paper label, title, year and PDF ID.",
      );
      return;
    }
    const data: ExamPaperForm = {
      examType: form.examType,
      group:
        form.examType === "tnpsc"
          ? (form.group as ExamPaperForm["group"])
          : null,
      stage: form.stage,
      paper:
        form.examType === "upsc" && form.stage === "prelims"
          ? (form.paper as PrelimsPaper)
          : null,
      label:
        form.examType === "tnpsc" && form.stage === "mains"
          ? form.label.trim()
          : null,
      title: form.title.trim(),
      year: Number(form.year),
      pdfId: form.pdfId.trim(),
    };
    try {
      if (editing) await update({ id: editing._id, data }).unwrap();
      else await create(data).unwrap();
      close();
    } catch (err) {
      setError(errorMessage(err));
    }
  };
  const destroy = async (id: string) => {
    if (!window.confirm("Delete this exam paper?")) return;
    try {
      await remove(id).unwrap();
    } catch (err) {
      setError(errorMessage(err));
    }
  };
  const columns: GridColDef<ExamPaper>[] = [
    {
      field: "examType",
      headerName: "Exam",
      flex: 0.75,
      valueFormatter: (v) => label(String(v)),
    },
    {
      field: "stage",
      headerName: "Stage",
      flex: 0.8,
      valueFormatter: (v) => label(String(v)),
    },
    {
      field: "paper",
      headerName: "Paper",
      flex: 0.75,
      valueFormatter: (v) => (v ? label(String(v)) : "Mains"),
    },
    {
      field: "label",
      headerName: "Paper label",
      flex: 1.2,
      valueFormatter: (v) => v || "—",
    },
    { field: "title", headerName: "Title", flex: 1.6 },
    { field: "year", headerName: "Year", width: 90 },
    { field: "pdfId", headerName: "PDF ID", flex: 1.4 },
    {
      field: "group",
      headerName: "TNPSC group",
      flex: 1,
      valueFormatter: (v) =>
        v === "group-2"
          ? "Group 2 & 2A"
          : v === "group-1"
            ? "Group 1"
            : v === "group-4"
              ? "Group 4"
              : "—",
    },
    {
      field: "actions",
      type: "actions",
      headerName: "Actions",
      width: 110,
      getActions: ({ row }) => [
        <GridActionsCellItem
          key="edit"
          icon={<EditOutlined color="primary" />}
          label="Edit"
          onClick={() => editOpen(row)}
        />,
        <GridActionsCellItem
          key="delete"
          icon={<DeleteOutlined color="error" />}
          label="Delete"
          onClick={() => void destroy(row._id)}
        />,
      ],
    },
  ];
  const filtered = useMemo(
    () =>
      rows.filter((row) =>
        `${row.examType} ${row.stage} ${row.paper ?? ""} ${row.label ?? ""} ${row.title} ${row.year} ${row.pdfId}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [rows, query],
  );
  return (
    <Box className="contentPage">
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
          justifyContent: "space-between",
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4">Exam Papers</Typography>
          <Typography color="text.secondary">
            Manage UPSC and TNPSC prelims and mains PDFs.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={createOpen}>
          Add paper
        </Button>
      </Box>
      {error && !open && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}
      {loadError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Unable to load exam papers.
        </Alert>
      )}
      <TextField
        size="small"
        placeholder="Search exam papers..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        sx={{ mb: 2, width: { xs: "100%", sm: 360 } }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          },
        }}
      />
      <Box sx={{ height: 430, width: "100%", bgcolor: "#fff" }}>
        <DataGrid
          rows={filtered}
          getRowId={(row) => row._id}
          columns={columns}
          loading={isLoading}
          pageSizeOptions={[5, 10, 25]}
          initialState={{
            pagination: { paginationModel: { pageSize: 5, page: 0 } },
          }}
          disableRowSelectionOnClick
        />
      </Box>
      <Dialog
        open={open}
        onClose={saving ? undefined : close}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editing ? "Update exam paper" : "Add exam paper"}
        </DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mt: 1 }}>
              {error}
            </Alert>
          )}
          <TextField
            select
            required
            fullWidth
            label="Exam type"
            value={form.examType}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                examType: e.target.value as ExamType,
                group: "",
                stage: "",
                paper: "",
                label: "",
              }))
            }
            sx={{ mt: 2, mb: 2 }}
          >
            {EXAM_TYPES.map((item) => (
              <MenuItem key={item} value={item}>
                {label(item)}
              </MenuItem>
            ))}
          </TextField>
          {form.examType === "tnpsc" && (
            <TextField
              select
              required
              fullWidth
              label="TNPSC group"
              value={form.group}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  group: e.target.value as FormValues["group"],
                  stage: e.target.value === "group-4" ? "prelims" : "",
                  paper: "",
                  label: "",
                }))
              }
              sx={{ mb: 2 }}
            >
              <MenuItem value="group-1">Group 1</MenuItem>
              <MenuItem value="group-2">Group 2 &amp; 2A</MenuItem>
              <MenuItem value="group-4">Group 4</MenuItem>
            </TextField>
          )}
          {(form.examType === "upsc" ||
            (form.examType === "tnpsc" &&
              form.group &&
              form.group !== "group-4")) && (
            <TextField
              select
              required
              fullWidth
              label="Stage"
              value={form.stage}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  stage: e.target.value as ExamStage,
                  paper: "",
                  label: "",
                }))
              }
              sx={{ mb: 2 }}
            >
              {EXAM_STAGES.map((item) => (
                <MenuItem key={item} value={item}>
                  {label(item)}
                </MenuItem>
              ))}
            </TextField>
          )}
          {form.examType === "upsc" && form.stage === "prelims" && (
            <TextField
              select
              required
              fullWidth
              label="Prelims paper"
              value={form.paper}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  paper: e.target.value as PrelimsPaper,
                }))
              }
              sx={{ mb: 2 }}
            >
              {PRELIMS_PAPERS.map((item) => (
                <MenuItem key={item} value={item}>
                  {label(item)}
                </MenuItem>
              ))}
            </TextField>
          )}
          {form.examType === "tnpsc" && form.stage === "mains" && (
            <TextField
              required
              fullWidth
              label="Paper label"
              helperText="For example, General Studies Paper I."
              value={form.label}
              onChange={(e) =>
                setForm((f) => ({ ...f, label: e.target.value }))
              }
              sx={{ mb: 2 }}
            />
          )}
          <TextField
            required
            fullWidth
            label="Title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            sx={{ mb: 2 }}
          />
          <TextField
            required
            fullWidth
            type="number"
            label="Year"
            value={form.year}
            onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
            sx={{ mb: 2 }}
            slotProps={{ htmlInput: { min: 1900, max: 2100 } }}
          />
          <TextField
            required
            fullWidth
            label="PDF ID"
            helperText="The PDF/document identifier used by your website."
            value={form.pdfId}
            onChange={(e) => setForm((f) => ({ ...f, pdfId: e.target.value }))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={close} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() => void save()}
            disabled={saving}
          >
            {saving ? "Saving..." : editing ? "Update" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
