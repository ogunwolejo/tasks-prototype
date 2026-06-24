"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { userApi, authApi } from "@/services/auth.service";
import { User } from "@/types/auth.types";
import { useUserStore } from "@/stores/useUserStore";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/helpers";
import {
  User as UserIcon, Save, Loader2, Camera, Trash2, Image as ImageIcon,
  Lock, KeyRound, Mail, Phone, MessageCircle, Briefcase, Code, Globe,
  ChevronDown, Search, Calendar,
} from "lucide-react";
import { getCountries, getCountryCallingCode, CountryCode } from "libphonenumber-js";

// build country list from libphonenumber-js
const COUNTRY_LIST = getCountries().map((code) => {
  const callingCode = getCountryCallingCode(code as CountryCode);
  return {
    code: code as CountryCode,
    callingCode: `+${callingCode}`,
    name: new Intl.DisplayNames(["en"], { type: "region" }).of(code) || code,
    flag: code
      .toUpperCase()
      .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0))),
  };
}).sort((a, b) => a.name.localeCompare(b.name));

function CountrySelector({
  selected,
  onSelect,
  disabled,
}: {
  selected: (typeof COUNTRY_LIST)[0] | null;
  onSelect: (c: (typeof COUNTRY_LIST)[0]) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  const filtered = COUNTRY_LIST.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.callingCode.includes(search)
  );

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className="h-11 min-w-[110px] bg-white/60 border border-white/70 rounded-xl px-3 flex items-center gap-2 text-sm text-slate-700 hover:border-[#8a9df0]/50 hover:bg-white/80 transition-all shadow-sm disabled:opacity-50"
      >
        <span className="text-lg leading-none">
          {selected?.flag ?? "🌍"}
        </span>
        <span className="font-medium text-[#8a9df0]">
          {selected?.callingCode ?? "+?"}
        </span>
        <ChevronDown
          size={13}
          className={`text-slate-400 transition-transform ml-auto ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute z-30 mt-2 w-72 bg-white/95 backdrop-blur-xl rounded-2xl border border-white/70 shadow-2xl overflow-hidden">
          {/* Search */}
          <div className="p-2 border-b border-slate-100">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search country..."
                className="w-full pl-8 pr-3 py-2 text-sm bg-slate-50 rounded-xl border-0 outline-none text-slate-700 placeholder:text-slate-400"
              />
            </div>
          </div>
          {/* List */}
          <div className="max-h-60 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="text-center text-sm text-slate-400 py-6">No results</p>
            ) : (
              filtered.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    onSelect(c);
                    setOpen(false);
                    setSearch("");
                  }}
                  className={`w-full text-left px-4 py-2.5 flex items-center gap-3 text-sm transition-colors
                    ${selected?.code === c.code
                      ? "bg-[#8a9df0]/10 text-[#8a9df0] font-medium"
                      : "text-slate-600 hover:bg-slate-50"
                    }`}
                >
                  <span className="text-lg leading-none w-7 text-center">{c.flag}</span>
                  <span className="flex-1 truncate">{c.name}</span>
                  <span className="text-xs text-slate-400 shrink-0">{c.callingCode}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Custom Calendar Component ───────────────────────────────────────────────
function CustomCalendar({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => {
    if (value) return new Date(value);
    return new Date();
  });
  const calendarRef = useRef<HTMLDivElement>(null);

  const today = new Date();
  const maxDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  
  const selectedDate = value ? new Date(value) : null;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleDateSelect = (day: number) => {
    const selected = new Date(year, month, day);
    if (selected > maxDate) return;
    
    const formatted = selected.toISOString().split('T')[0];
    onChange(formatted);
    setIsOpen(false);
  };

  const goToPrevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    const nextMonth = new Date(year, month + 1, 1);
    if (nextMonth <= maxDate || nextMonth.getMonth() === maxDate.getMonth()) {
      setViewDate(nextMonth);
    }
  };

  const isSelected = (day: number) => {
    if (!selectedDate) return false;
    return selectedDate.getFullYear() === year &&
           selectedDate.getMonth() === month &&
           selectedDate.getDate() === day;
  };

  const isToday = (day: number) => {
    return today.getFullYear() === year &&
           today.getMonth() === month &&
           today.getDate() === day;
  };

  const isDisabled = (day: number) => {
    const date = new Date(year, month, day);
    return date > maxDate;
  };

  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="h-9" />);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const disabled_date = isDisabled(day);
    days.push(
      <button
        key={day}
        type="button"
        disabled={disabled_date}
        onClick={() => handleDateSelect(day)}
        className={`h-9 rounded-lg text-sm font-medium transition-all
          ${isSelected(day)
            ? "bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white shadow-md"
            : isToday(day)
              ? "bg-[#8a9df0]/10 text-[#8a9df0] ring-1 ring-[#8a9df0]/30"
              : disabled_date
                ? "text-slate-300 cursor-not-allowed"
                : "text-slate-600 hover:bg-[#8a9df0]/10 hover:text-[#8a9df0]"
          }`}
      >
        {day}
      </button>
    );
  }

  return (
    <div ref={calendarRef} className="relative">
      <div className="relative">
        <Input
          value={value}
          readOnly
          placeholder="Select date"
          disabled={disabled}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className={`${inputCls} pl-9 pr-10 cursor-pointer`}
        />
        <Calendar 
          size={15} 
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a9df0] pointer-events-none" 
        />
        {value && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange("");
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            ×
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-40 mt-2 w-72 bg-white/95 backdrop-blur-xl rounded-2xl border border-white/70 shadow-2xl p-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={goToPrevMonth}
              className="p-1.5 rounded-lg hover:bg-[#8a9df0]/10 text-slate-500 hover:text-[#8a9df0] transition-colors"
            >
              <ChevronDown size={16} className="rotate-90" />
            </button>
            <h3 className="font-semibold text-slate-700 text-sm">
              {months[month]} {year}
            </h3>
            <button
              type="button"
              onClick={goToNextMonth}
              disabled={new Date(year, month + 1, 1) > maxDate}
              className={`p-1.5 rounded-lg transition-colors
                ${new Date(year, month + 1, 1) > maxDate
                  ? "text-slate-300 cursor-not-allowed"
                  : "hover:bg-[#8a9df0]/10 text-slate-500 hover:text-[#8a9df0]"
                }`}
            >
              <ChevronDown size={16} className="-rotate-90" />
            </button>
          </div>

          {/* Day names */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
              <div key={day} className="h-8 flex items-center justify-center text-xs font-medium text-slate-400">
                {day}
              </div>
            ))}
          </div>

          {/* Days */}
          <div className="grid grid-cols-7 gap-1">
            {days}
          </div>

          {/* Footer */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setIsOpen(false);
              }}
              className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => {
                const todayStr = maxDate.toISOString().split('T')[0];
                onChange(todayStr);
                setViewDate(maxDate);
                setIsOpen(false);
              }}
              className="text-xs text-[#8a9df0] hover:text-[#7b8fe0] font-medium transition-colors"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Section wrapper ────────────────────────────────────────────────────────
function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="p-2 bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/30 rounded-xl text-[#8a9df0] shadow-sm">
          {icon}
        </div>
        <h3 className="font-semibold text-slate-700 text-sm tracking-wide">{title}</h3>
      </div>
      {children}
    </div>
  );
}

// ─── Labeled input ───────────────────────────────────────────────────────────
function Field({
  label,
  required,
  icon,
  children,
  className,
}: {
  label: string;
  required?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5 ml-0.5">
        {icon}
        {label}
        {required && <span className="text-red-400">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  "bg-white/60 border border-white/70 rounded-xl h-11 text-sm shadow-sm hover:border-[#8a9df0]/30 focus-visible:ring-[#8a9df0]/30 focus-visible:border-[#8a9df0]/50 transition-all placeholder:text-slate-300";

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function ProfilePage() {
  const router = useRouter();
  const { clearUser, setUser } = useUserStore();

  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<(typeof COUNTRY_LIST)[0] | null>(
    COUNTRY_LIST.find((c) => c.code === "IR") ?? null
  );

  const [formData, setFormData] = useState({
    firstName: "", lastName: "",
    dateOfBirth: "",
    phoneNumber: "",
    instagram: "", telegram: "", linkedin: "", github: "", portfolio: "",
  });

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingImage, setDeletingImage] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await userApi.getProfile();
      setProfile(data);
      setFormData({
        firstName: data.firstName, lastName: data.lastName,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth).toISOString().split('T')[0] : "",
        phoneNumber: data.phoneNumber || "",
        instagram: data.instagram || "", telegram: data.telegram || "",
        linkedin: data.linkedin || "", github: data.github || "",
        portfolio: data.portfolio || "",
      });
    } catch { toast.error("Failed to load profile"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
  e.preventDefault();
  
  const payload: any = {};
  
  if (formData.firstName.trim()) payload.firstName = formData.firstName.trim();
  if (formData.lastName.trim()) payload.lastName = formData.lastName.trim();
  
  payload.dateOfBirth = formData.dateOfBirth || null;
  payload.phoneNumber = formData.phoneNumber || null;
  payload.instagram = formData.instagram || null;
  payload.telegram = formData.telegram || null;
  payload.linkedin = formData.linkedin || null;
  payload.github = formData.github || null;
  payload.portfolio = formData.portfolio || null;

  try {
    setSaving(true);
    const result = await userApi.updateProfile(payload);
    setProfile(result.user); 
    setUser(result.user);
    toast.success("Profile updated");
  } catch (error: any) { 
    toast.error(error.response?.data?.message || "Failed to update profile"); 
  } finally { 
    setSaving(false); 
  }
};

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    if (!file.type.match(/\/(jpg|jpeg|png)$/)) return toast.error("Only JPG, JPEG, PNG allowed");
    if (file.size > 5 * 1024 * 1024) return toast.error("Max 5MB");
    const reader = new FileReader();
    reader.onload = () => setSelectedImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleUploadImage = async () => {
    if (!selectedImage) return;
    try {
      setUploading(true);
      const result = await userApi.updateProfileImage({ image: selectedImage });
      setProfile(result.user); setUser(result.user); setSelectedImage(null);
      toast.success("Image updated");
    } catch (error: any) { toast.error(error.response?.data?.message || "Failed"); }
    finally { setUploading(false); }
  };

  const handleDeleteImage = async () => {
    try {
      setDeletingImage(true);
      const result = await userApi.deleteProfileImage();
      setProfile(result.user); setUser(result.user);
      toast.success("Image removed");
    } catch (error: any) { toast.error(error.response?.data?.message || "Failed"); }
    finally { setDeletingImage(false); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword)
      return toast.error("All fields required");
    if (newPassword !== confirmPassword) return toast.error("Passwords don't match");
    if (newPassword.length < 6) return toast.error("Min 6 characters");
    try {
      setChangingPassword(true);
      await authApi.changePassword({ currentPassword, newPassword, confirmPassword });
      toast.success("Password changed. Login again.");
      clearUser(); router.push("/auth/login");
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setChangingPassword(false); }
  };

  const field = (key: keyof typeof formData) => ({
    value: formData[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setFormData({ ...formData, [key]: e.target.value }),
    disabled: saving,
    className: inputCls,
  });

  if (loading)
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-[#8a9df0]" />
      </div>
    );

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
       <div className="max-w-2xl mx-auto space-y-6">

          {/* Page header */}
          <div>
            <h2 className="text-2xl font-bold text-slate-800">My Profile</h2>
            <p className="text-sm text-slate-400 mt-1">
              Manage your personal information, image, and password.
            </p>
          </div>

          <form onSubmit={handleUpdateProfile}>
            <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl space-y-8">

              {/* ── Avatar ─────────────────────────────────────────────── */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-7 border-b border-slate-100">
                <div className="relative shrink-0">
                  {profile?.profileImage || selectedImage ? (
                    <img
                      src={selectedImage || getImageUrl(profile?.profileImage) || ""}
                      alt=""
                      className="w-24 h-24 rounded-2xl object-cover ring-4 ring-white shadow-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#8a9df0]/20 to-[#E3D7FF]/30 flex items-center justify-center ring-4 ring-white shadow-lg">
                      <UserIcon size={36} className="text-[#8a9df0]/60" />
                    </div>
                  )}
                  {profile?.profileImage && !selectedImage && (
                    <button
                      type="button"
                      onClick={handleDeleteImage}
                      disabled={deletingImage}
                      className="absolute -top-2 -right-2 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 transition-colors"
                    >
                      {deletingImage
                        ? <Loader2 size={12} className="animate-spin" />
                        : <Trash2 size={12} />}
                    </button>
                  )}
                </div>

                <div className="flex-1 text-center sm:text-left space-y-2">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">
                      {profile?.firstName} {profile?.lastName}
                    </h3>
                    <p className="text-sm text-slate-400 flex items-center justify-center sm:justify-start gap-1.5 mt-0.5">
                      <Mail size={12} />{profile?.email}
                    </p>
                  </div>
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <Badge className="bg-[#8a9df0]/10 text-[#8a9df0] border-0 text-xs px-2.5">
                      {profile?.role}
                    </Badge>
                    <Badge
                      className={`border-0 text-xs px-2.5 ${
                        profile?.status === "ACTIVE"
                          ? "bg-green-100 text-green-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {profile?.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                    <label className="cursor-pointer">
                      <input
                        type="file" accept="image/*"
                        className="hidden" onChange={handleImageSelect}
                      />
                      <Button
                        type="button" variant="outline" size="sm"
                        className="rounded-xl border-[#8a9df0]/40 text-[#8a9df0] hover:bg-[#8a9df0]/10 h-8 text-xs gap-1.5"
                        asChild
                      >
                        <span><Camera size={13} />Change Photo</span>
                      </Button>
                    </label>
                    {selectedImage && (
                      <Button
                        type="button" size="sm" onClick={handleUploadImage}
                        disabled={uploading}
                        className="bg-[#8a9df0] text-white rounded-xl h-8 text-xs gap-1.5"
                      >
                        {uploading
                          ? <Loader2 size={13} className="animate-spin" />
                          : <ImageIcon size={13} />}
                        Upload
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* ── Personal Info ──*/}
              <Section icon={<UserIcon size={15} />} title="Personal Information">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="First Name">
                       <Input {...field("firstName")} placeholder="John" />
                     </Field>
                       <Field label="Last Name">
                       <Input {...field("lastName")} placeholder="Doe" />
                      </Field>
                       </div>
                     </Section>

              {/* ── Contact ────*/}
              <Section icon={<Phone size={15} />} title="Contact">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Date of Birth" icon={<Calendar size={11} className="text-purple-400" />}>
                    <CustomCalendar
                      value={formData.dateOfBirth}
                      onChange={(value) => setFormData({ ...formData, dateOfBirth: value })}
                      disabled={saving}
                    />
                  </Field>
                  <Field label="Phone Number">
                    <div className="flex gap-2">
                      <CountrySelector
                        selected={selectedCountry}
                        onSelect={setSelectedCountry}
                        disabled={saving}
                      />
                      <Input
                        {...field("phoneNumber")}
                        placeholder="9123456789"
                        className={`${inputCls} flex-1`}
                      />
                    </div>
                  </Field>
                </div>
              </Section>

              {/* ── Social & Links ──────────────────────────────────────── */}
              <Section icon={<Globe size={15} />} title="Social & Links">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Instagram"
                    icon={<span className="text-pink-400 text-[10px] font-bold">IG</span>}
                  >
                    <Input {...field("instagram")} placeholder="@username" />
                  </Field>
                  <Field label="Telegram" icon={<MessageCircle size={11} className="text-sky-400" />}>
                    <Input {...field("telegram")} placeholder="@username" />
                  </Field>
                  <Field label="LinkedIn" icon={<Briefcase size={11} className="text-blue-500" />}>
                    <Input {...field("linkedin")} placeholder="linkedin.com/in/..." />
                  </Field>
                  <Field label="GitHub" icon={<Code size={11} className="text-slate-500" />}>
                    <Input {...field("github")} placeholder="github.com/..." />
                  </Field>
                  <Field label="Portfolio" icon={<Globe size={11} className="text-[#8a9df0]" />} className="sm:col-span-2">
                    <Input {...field("portfolio")} placeholder="https://..." />
                  </Field>
                </div>
              </Section>

              {/* ── Save ────────────────────────────────────────────────── */}
              <div className="pt-1 border-t border-slate-100">
                <Button
                  type="submit" disabled={saving}
                  className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl h-11 shadow-md text-sm px-8 gap-2 hover:opacity-90 transition-opacity"
                >
                  {saving
                    ? <Loader2 className="h-4 w-4 animate-spin" />
                    : <Save size={15} />}
                  Save Changes
                </Button>
              </div>
            </div>
          </form>

          {/* ── Change Password (separate card) ──────────────────────── */}
          <div className="bg-white/50 backdrop-blur-xl border border-white/60 rounded-3xl p-6 sm:p-8 shadow-xl">
            <Section icon={<Lock size={15} />} title="Change Password">
              <form onSubmit={handleChangePassword} className="space-y-4 mt-1">
                <Field label="Current Password">
                  <div className="relative">
                    <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                    <Input
                      type="password" value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      disabled={changingPassword}
                      className={`${inputCls} pl-9`}
                      placeholder="••••••••"
                    />
                  </div>
                </Field>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="New Password">
                    <div className="relative">
                      <KeyRound size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                      <Input
                        type="password" value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        disabled={changingPassword} minLength={6}
                        className={`${inputCls} pl-9`}
                        placeholder="••••••••"
                      />
                    </div>
                  </Field>
                  <Field label="Confirm Password">
                    <div className="relative">
                      <KeyRound size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                      <Input
                        type="password" value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        disabled={changingPassword} minLength={6}
                        className={`${inputCls} pl-9`}
                        placeholder="••••••••"
                      />
                    </div>
                  </Field>
                </div>
                <Button
                  type="submit" disabled={changingPassword}
                  className="bg-gradient-to-r from-[#8a9df0] to-[#F995E1] text-white rounded-xl h-10 text-sm px-6 gap-2 hover:opacity-90 transition-opacity shadow-md"
                >
                  {changingPassword
                    ? <Loader2 className="h-4 w-4 animate-spin" />
                    : <Lock size={14} />}
                  Change Password
                </Button>
              </form>
            </Section>
          </div>

        </div>
      </div>
    </div>
  );
}