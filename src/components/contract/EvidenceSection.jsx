import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';

import toast from 'react-hot-toast';

import {
  FileText,
  Upload,
  Download,
  ShieldCheck,
  CheckCircle2,
  Paperclip,
  FolderOpen,
  FileCheck,
  Receipt,
  AlertCircle,
  Loader2,
  X,
  Search,
  RefreshCw,
  Eye,
} from 'lucide-react';

import { evidenceService } from '../../services/evidenceService';

// ============================================================
// TRUSTMESH — EVIDENCE VAULT
// ============================================================

const DOCUMENT_TYPES = [
  {
    value: 'AGREEMENT',
    label: 'Contract agreement',
  },
  {
    value: 'DELIVERABLE',
    label: 'Project deliverable',
  },
  {
    value: 'DISPUTE_PROOF',
    label: 'Dispute evidence',
  },
  {
    value: 'OTHER',
    label: 'Other document',
  },
];

const TYPE_STYLES = {
  AGREEMENT: {
    label: 'Agreement',
    icon: FileText,
    color: '#80632F',
    background: '#EEE5D4',
  },

  DELIVERABLE: {
    label: 'Deliverable',
    icon: FileCheck,
    color: '#405B70',
    background: '#E4E9EF',
  },

  PAYMENT_PROOF: {
    label: 'Payment proof',
    icon: Receipt,
    color: '#254638',
    background: '#E7E9DF',
  },

  DISPUTE_PROOF: {
    label: 'Dispute proof',
    icon: AlertCircle,
    color: '#A6534C',
    background: '#F8EAE7',
  },

  OTHER: {
    label: 'Other document',
    icon: FileText,
    color: '#62695F',
    background: '#F0F1EC',
  },
};

const EMPTY_EVIDENCE = [];

function getArray(value) {
  if (Array.isArray(value)) return value;

  if (Array.isArray(value?.content)) {
    return value.content;
  }

  return [];
}

function formatDate(value) {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes)) return '';

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getDocumentStyle(type) {
  return TYPE_STYLES[type] || {
    ...TYPE_STYLES.OTHER,
    label: String(type || 'Document').replace(/_/g, ' '),
  };
}

// ============================================================
// MAIN EVIDENCE COMPONENT
// ============================================================

export default function EvidenceSection({
  contractId,
  role,
  evidenceList: initialEvidence = EMPTY_EVIDENCE,
  onUpdated,
}) {
  const [evidenceList, setEvidenceList] = useState(
    getArray(initialEvidence)
  );

  const [file, setFile] = useState(null);
  const [type, setType] = useState('AGREEMENT');

  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('ALL');

  const fileInputRef = useRef(null);
  const uploadLock = useRef(false);
  const downloadLock = useRef(false);
  const requestVersion = useRef(0);

  // ==========================================================
  // FETCH BACKEND EVIDENCE
  // ==========================================================

  const fetchEvidence = useCallback(async () => {
    if (contractId == null || contractId === '') {
      return;
    }

    const version = ++requestVersion.current;

    setLoading(true);
    setLoadError('');

    try {
      const res = await evidenceService.getByContract(
        contractId
      );

      if (version !== requestVersion.current) {
        return;
      }

      setEvidenceList(getArray(res.data));

    } catch (err) {
      if (version !== requestVersion.current) {
        return;
      }

      console.error(
        'Failed to load evidence artifacts:',
        err
      );

      setLoadError(
        'Unable to refresh evidence records.'
      );

    } finally {
      if (version === requestVersion.current) {
        setLoading(false);
      }
    }
  }, [contractId]);

  // ==========================================================
  // SYNCHRONIZE PARENT CONTRACT WORKSPACE
  // ==========================================================

  useEffect(() => {
    requestVersion.current++;
    setEvidenceList(getArray(initialEvidence));
    setLoading(false);
  }, [initialEvidence, contractId]);

  useEffect(() => {
    setFile(null);
    setQuery('');
    setFilter('ALL');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    fetchEvidence();

    return () => {
      requestVersion.current++;
    };

  }, [fetchEvidence]);

  // ==========================================================
  // SELECT FILE
  // ==========================================================

  function handleFileSelect(event) {
    const selected =
      event.target.files?.[0] ?? null;

    if (!selected) {
      setFile(null);
      return;
    }

    if (!/\.(pdf|png|jpe?g)$/i.test(selected.name)) {
      toast.error(
        'Please select a PDF, PNG or JPG document'
      );

      event.target.value = '';

      setFile(null);
      return;
    }

    setFile(selected);
  }

  function removeFile() {
    setFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  // ==========================================================
  // UPLOAD EXISTING EVIDENCE TYPE
  // ==========================================================

  const handleUpload = async (event) => {
    event.preventDefault();

    if (
      uploadLock.current ||
      role !== 'FREELANCER'
    ) {
      return;
    }

    if (contractId == null || contractId === '') {
      return toast.error('Contract ID is unavailable');
    }

    if (!file) {
      return toast.error(
        'Please choose a file to upload'
      );
    }

    uploadLock.current = true;
    setUploading(true);

    try {
      // Existing backend upload API.

      await evidenceService.upload(
        contractId,
        type,
        file
      );

      toast.success(
        'Document uploaded to the Evidence Vault!'
      );

      removeFile();

      await fetchEvidence();

      try {
        await onUpdated?.();
      } catch {
        toast.error(
          'Document uploaded, but the workspace could not refresh'
        );
      }

    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Upload failed'
      );

    } finally {
      uploadLock.current = false;
      setUploading(false);
    }
  };

  // ==========================================================
  const handleView = async (item) => {
    if (!item.downloadUrl) {
      toast.error('Document preview not available');
      return;
    }
    try {
      await evidenceService.viewFile(item.downloadUrl);
    } catch (error) {
      toast.error(error?.message || 'Unable to open document');
    }
  };

  // DOWNLOAD DOCUMENT
  // ==========================================================

  const handleDownload = async (item) => {
    if (downloadLock.current) return;

    if (!item.downloadUrl) {
      return toast.error(
        'Download link not available'
      );
    }

    const id =
      item.evidenceId ??
      item.id ??
      item.downloadUrl;

    const documentType =
      String(item.type || 'document').toLowerCase();

    const filename =
      item.filename ||
      `${documentType}_artifact_${item.evidenceId ?? item.id ?? 'file'}`;

    downloadLock.current = true;
    setDownloadingId(id);

    const toastId = toast.loading(
      `Fetching ${documentType.replace(/_/g, ' ')}...`
    );

    try {
      await evidenceService.downloadFile(
        item.downloadUrl,
        filename
      );

      toast.success(
        'Document downloaded successfully!',
        { id: toastId }
      );

    } catch {
      toast.error(
        'Failed to download document from backend',
        { id: toastId }
      );

    } finally {
      downloadLock.current = false;
      setDownloadingId(null);
    }
  };

  // ==========================================================
  // DOCUMENT FILTERING
  // ==========================================================

  const search = query.trim().toLowerCase();

  const filteredEvidence = evidenceList.filter((item) => {
    const matchesType =
      filter === 'ALL' ||
      item.type === filter;

    const matchesSearch =
      String(item.filename || '')
        .toLowerCase()
        .includes(search) ||

      String(item.type || '')
        .toLowerCase()
        .replace(/_/g, ' ')
        .includes(search);

    return matchesType && matchesSearch;
  });

  const filters = [
    ['ALL', 'All documents'],
    ['AGREEMENT', 'Agreements'],
    ['DELIVERABLE', 'Deliverables'],
    ['PAYMENT_PROOF', 'Payment proofs'],
    ['DISPUTE_PROOF', 'Disputes'],
    ['OTHER', 'Other'],
  ];

  return (
    <section
      className="
        bg-white
        border border-[#DEDDD4]
        rounded-lg
        p-4 sm:p-6
        text-[#292D27]
        min-w-0
      "
      aria-label="Contract evidence vault"
    >

      <style>{`
        @keyframes tm-evidence-enter {
          from {
            opacity: 0;
            transform: translateY(5px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .tm-evidence-enter {
          animation: tm-evidence-enter 350ms ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .tm-evidence-enter {
            animation: none;
          }
        }
      `}</style>

      {/* SECTION HEADER */}

      <div className="
        flex flex-wrap
        justify-between
        items-start
        gap-4
      ">

        <div>

          <span className="
            text-[10px]
            font-semibold
            uppercase tracking-[0.17em]
            text-[#80632F]
          ">
            Project documentation
          </span>

          <h2 className="
            font-serif
            text-2xl sm:text-3xl
            tracking-tight
            text-[#254638]
            mt-2
          ">
            Immutable Evidence Vault
          </h2>

          <p className="
            text-sm text-[#62695F]
            leading-relaxed mt-2
          ">
            Agreements, deliverables, test artifacts and
            payment proofs associated with the contract.
          </p>

        </div>

        <div className="
          bg-[#E7E9DF]
          text-[#254638]
          rounded-md
          w-11 h-11
          flex items-center justify-center
        ">

          <ShieldCheck
            size={23}
            strokeWidth={1.5}
          />

        </div>

      </div>

      {/* DOCUMENT UPLOAD — FREELANCER ONLY */}

      {role === 'FREELANCER' ? (

        <form
          onSubmit={handleUpload}
          className="
            border border-[#DEDDD4]
            bg-[#FAF9F5]
            rounded-lg
            p-4 sm:p-5
            mt-6
          "
        >

          <h3 className="text-sm font-semibold text-[#254638]">
            Upload supporting documents
          </h3>

          <p className="text-xs text-[#62695F] mt-1">
            Add relevant evidence to the contract record.
          </p>

          <label className="
            block text-xs font-medium
            text-[#62695F] mt-4
          ">

            Document category

            <select
              value={type}
              disabled={uploading}
              onChange={(e) => setType(e.target.value)}
              className="
                block w-full
                bg-white
                border border-[#DEDDD4]
                rounded-md
                px-3 py-2.5
                text-sm
                mt-2
                focus:outline-none
                focus:ring-2 focus:ring-[#94B5A4]
              "
            >

              {DOCUMENT_TYPES.map((item) => (

                <option
                  key={item.value}
                  value={item.value}
                >
                  {item.label}
                </option>

              ))}

            </select>

          </label>

          {/* FILE PICKER */}

          <div className="
            border border-dashed border-[#B8BDAE]
            rounded-md bg-white
            mt-4 p-6 text-center
          ">

            <Upload
              size={26}
              strokeWidth={1.4}
              className="mx-auto text-[#80632F]"
            />

            <p className="
              text-sm font-medium
              text-[#254638]
              mt-3
            ">
              Choose a supporting document
            </p>

            <p className="text-xs text-[#62695F] mt-1">
              Supported formats: PDF, PNG, JPG and JPEG
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={handleFileSelect}
              className="hidden"
              disabled={uploading}
            />

            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="
                mt-4
                px-5 py-2.5
                border border-[#DEDDD4]
                rounded-md
                text-xs font-medium
                text-[#254638]
                hover:bg-[#E7E9DF]
                transition-colors
                disabled:opacity-50
              "
            >
              Browse files
            </button>

          </div>

          {/* SELECTED FILE */}

          {file && (

            <div className="
              flex items-center gap-3
              bg-white
              border border-[#DEDDD4]
              rounded-md
              p-3 mt-3
            ">

              <div className="
                bg-[#E7E9DF]
                text-[#254638]
                w-10 h-10
                rounded-md
                flex items-center justify-center
                shrink-0
              ">

                <Paperclip size={18} />

              </div>

              <div className="flex-1 min-w-0">

                <p className="
                  text-sm font-medium
                  text-[#292D27]
                  break-all
                ">
                  {file.name}
                </p>

                <p className="text-xs text-[#62695F] mt-1">
                  {formatFileSize(file.size)}
                </p>

              </div>

              <button
                type="button"
                onClick={removeFile}
                disabled={uploading}
                aria-label="Remove selected document"
                className="
                  text-[#62695F]
                  hover:text-[#A6534C]
                  p-2
                  rounded-md
                "
              >
                <X size={17} />
              </button>

            </div>

          )}

          <button
            type="submit"
            disabled={
              uploading ||
              !file ||
              contractId == null
            }
            className="
              w-full sm:w-auto
              inline-flex items-center
              justify-center gap-2
              bg-[#254638]
              text-white
              hover:bg-[#19382B]
              px-5 py-3
              rounded-md
              text-xs font-semibold
              mt-4
              transition-colors
              disabled:opacity-45
              disabled:cursor-not-allowed
              motion-safe:active:scale-[0.98]
            "
          >

            {uploading ? (

              <Loader2
                size={15}
                className="motion-safe:animate-spin"
              />

            ) : (

              <Upload size={15} />

            )}

            {uploading
              ? 'Uploading document...'
              : 'Upload to Vault'}

          </button>

        </form>

      ) : (

        /* READ-ONLY CLIENT VIEW */

        <div className="
          flex flex-wrap items-center
          justify-between gap-3
          bg-[#E7E9DF]
          border border-[#D4DCD1]
          p-4 rounded-md mt-6
        ">

          <div className="flex items-start gap-3">

            <ShieldCheck
              size={20}
              className="text-[#254638] shrink-0"
            />

            <div>

              <p className="
                text-sm font-semibold
                text-[#254638]
              ">
                Read-only access
              </p>

              <p className="
                text-xs text-[#62695F]
                leading-relaxed mt-1
              ">
                Evidence uploaded by the freelancer
                is available for review.
              </p>

            </div>

          </div>

          <span className="
            inline-flex items-center gap-1.5
            text-xs font-medium text-[#254638]
          ">

            <CheckCircle2 size={14} />

            Client view

          </span>

        </div>

      )}

      {/* DOCUMENT REGISTER */}

      <div className="mt-8">

        <div className="
          flex flex-wrap
          items-center justify-between
          gap-3
        ">

          <div>

            <h3 className="
              font-serif
              text-xl text-[#254638]
            ">
              Document register
            </h3>

            <p className="text-xs text-[#62695F] mt-1">

              {evidenceList.length}
              {' '}
              Stored
              {' '}
              {evidenceList.length === 1
                ? 'Artifact'
                : 'Artifacts'}

            </p>

          </div>

          <button
            type="button"
            onClick={fetchEvidence}
            disabled={loading}
            className="
              inline-flex items-center gap-1.5
              border border-[#DEDDD4]
              rounded-md px-3 py-2
              text-xs text-[#254638]
              hover:bg-[#FAF9F5]
              disabled:opacity-50
            "
          >

            <RefreshCw
              size={14}
              className={
                loading
                  ? 'motion-safe:animate-spin'
                  : ''
              }
            />

            Refresh

          </button>

        </div>

        {/* DOCUMENT SEARCH */}

        <div className="relative mt-5">

          <Search
            size={16}
            className="
              absolute left-3 top-1/2
              -translate-y-1/2
              text-[#62695F]
            "
          />

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search evidence documents..."
            aria-label="Search evidence documents"
            className="
              w-full
              border border-[#DEDDD4]
              rounded-md bg-white
              pl-10 pr-4 py-3
              text-sm
              focus:outline-none
              focus:ring-2 focus:ring-[#94B5A4]
            "
          />

        </div>

        {/* DOCUMENT FILTERS */}

        <div className="flex flex-wrap gap-2 mt-3">

          {filters.map(([key, label]) => (

            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={`
                px-3 py-1.5
                border rounded-md
                text-[11px]
                font-medium
                transition-colors
                ${filter === key
                  ? 'bg-[#254638] text-white border-[#254638]'
                  : 'bg-white text-[#62695F] border-[#DEDDD4] hover:border-[#B49A67]'
                }
              `}
            >
              {label}
            </button>

          ))}

        </div>

        {/* ERROR STATE */}

        {loadError && (

          <div
            role="alert"
            className="
              bg-[#F5EFE3]
              border border-[#DED0B2]
              rounded-md p-3
              text-xs text-[#80632F]
              flex items-start gap-2
              mt-4
            "
          >

            <AlertCircle
              size={15}
              className="shrink-0"
            />

            {loadError}

          </div>

        )}

        {/* DOCUMENT LIST */}

        {loading && evidenceList.length === 0 ? (

          <div className="py-12 text-center" role="status">

            <Loader2
              size={24}
              className="
                mx-auto text-[#254638]
                motion-safe:animate-spin
              "
            />

            <p className="text-xs text-[#62695F] mt-3">
              Loading evidence records...
            </p>

          </div>

        ) : filteredEvidence.length === 0 ? (

          <div className="
            p-10 text-center
            bg-[#FAF9F5]
            border border-dashed border-[#C8CBBE]
            rounded-md mt-5
          ">

            <FolderOpen
              size={30}
              strokeWidth={1.4}
              className="mx-auto text-[#B49A67]"
            />

            <h3 className="
              font-serif text-xl
              text-[#254638] mt-4
            ">

              {loadError
                ? 'Evidence records unavailable'
                : evidenceList.length === 0
                  ? 'No evidence artifacts uploaded yet.'
                  : 'No matching documents.'}

            </h3>

            <p className="text-xs text-[#62695F] mt-2">

              {loadError
                ? 'Refresh the document register to try again.'
                : evidenceList.length === 0
                  ? 'Supporting project records will appear here.'
                  : 'Try another search or document category.'}

            </p>

          </div>

        ) : (

          <div className="
            border-t border-[#B49A67]
            mt-5
            tm-evidence-enter
          ">

            {filteredEvidence.map((item, index) => {
              const config = getDocumentStyle(item.type);

              const Icon = config.icon;

              const id =
                item.evidenceId ??
                item.id ??
                item.downloadUrl;

              const filename =
                item.filename ||
                `${String(item.type || 'document').toLowerCase()}_artifact`;

              const isDownloading =
                downloadingId !== null &&
                downloadingId === id;

              return (

                <article
                  key={id ?? index}
                  className="
                    flex flex-wrap sm:flex-nowrap
                    items-center gap-3
                    py-4
                    border-b border-[#DEDDD4]
                    last:border-b-0
                  "
                >

                  <div
                    className="
                      w-11 h-11 shrink-0
                      rounded-md
                      flex items-center justify-center
                    "
                    style={{
                      backgroundColor: config.background,
                      color: config.color,
                    }}
                  >

                    <Icon
                      size={21}
                      strokeWidth={1.5}
                    />

                  </div>

                  <div className="flex-1 min-w-0">

                    <h4 className="
                      text-sm font-semibold
                      text-[#292D27]
                      break-all
                    ">
                      {filename}
                    </h4>

                    <div className="
                      flex flex-wrap
                      items-center gap-2
                      mt-2
                    ">

                      <span
                        className="
                          text-[10px]
                          font-medium
                          px-2 py-1
                          rounded-sm
                        "
                        style={{
                          backgroundColor: config.background,
                          color: config.color,
                        }}
                      >
                        {config.label}
                      </span>

                      {item.createdAt && (

                        <span className="text-[11px] text-[#62695F]">

                          Uploaded on:
                          {' '}
                          {formatDate(item.createdAt)}

                        </span>

                      )}

                    </div>

                    {item.evidenceId != null && (

                      <p className="
                        text-[10px]
                        text-[#62695F]
                        font-mono
                        mt-2
                      ">
                        Evidence #{item.evidenceId}
                      </p>

                    )}

                    {/* Display actual hash when returned by API */}

                    {(item.fileHash || item.hash) && (

                      <div className="
                        mt-3
                        bg-[#FAF9F5]
                        border border-[#DEDDD4]
                        p-2 rounded-sm
                      ">

                        <p className="text-[10px] text-[#62695F]">
                          Recorded file hash
                        </p>

                        <p className="
                          text-[10px]
                          font-mono text-[#254638]
                          break-all mt-1
                        ">

                          {item.fileHash || item.hash}

                        </p>

                      </div>

                    )}

                  </div>

                  {item.downloadUrl && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleView(item)}
                        className="
                          inline-flex items-center
                          justify-center gap-1.5
                          border border-[#254638]
                          bg-[#E7E9DF]
                          rounded-md
                          px-3 py-2
                          text-xs font-medium
                          text-[#254638]
                          hover:bg-[#DCE0D2]
                          transition-colors
                        "
                      >
                        <Eye size={15} />
                        View Document
                      </button>

                      <button
                        type="button"
                        disabled={downloadingId !== null}
                        onClick={() => handleDownload(item)}
                        className="
                          inline-flex items-center
                          justify-center gap-2
                          border border-[#DEDDD4]
                          rounded-md
                          px-3 py-2
                          text-xs font-medium
                          text-[#254638]
                          hover:bg-[#E7E9DF]
                          transition-colors
                          disabled:opacity-50
                        "
                      >

                        {isDownloading ? (

                          <Loader2
                            size={15}
                            className="motion-safe:animate-spin"
                          />

                        ) : (

                          <Download size={15} />

                        )}

                        {isDownloading
                          ? 'Downloading...'
                          : 'Download'}

                      </button>
                    </div>
                  )}

                </article>
              );
            })}

          </div>

        )}

      </div>

      {/* VAULT INFORMATION */}

      <div className="
        border-t border-[#DEDDD4]
        mt-6 pt-4
        flex items-start gap-2
      ">

        <ShieldCheck
          size={16}
          className="text-[#80632F] shrink-0"
        />

        <p className="
          text-[11px]
          text-[#62695F]
          leading-relaxed
        ">
          Maintain accurate copies of project agreements,
          completed work and payment receipts throughout
          the collaboration. Evidence integrity depends
          on the backend verification process.
        </p>

      </div>

    </section>
  );
}