import { useState, useEffect, useCallback } from "react";
import {
  DynamicSettings,
  DEFAULT_SETTINGS,
  IntegrationStatusResponse,
  IntegrationVerifyResponse,
} from "@/types";
import { settingsService } from "@/services/settingsService";

export function useSettings() {
  const [settings, setSettings] = useState<DynamicSettings>(DEFAULT_SETTINGS);
  const [settingIds, setSettingIds] = useState<{
    jiraId?: number;
    sandboxId?: number;
    githubId?: number;
  }>({});
  const [savedSecrets, setSavedSecrets] = useState<{ jira: boolean; github: boolean }>({
    jira: false,
    github: false,
  });
  const [showTokens, setShowTokens] = useState({ jira: false, github: false });
  const [saveToast, setSaveToast] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [integrationStatus, setIntegrationStatus] =
    useState<IntegrationStatusResponse | null>(null);
  const [verifyResult, setVerifyResult] =
    useState<IntegrationVerifyResponse | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const refreshStatus = useCallback(async () => {
    try {
      const status = await settingsService.getIntegrationStatus();
      setIntegrationStatus(status);
      return status;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    settingsService.getSettings().then(({ settings: loaded, ids, hasSecret }) => {
      if (!active) return;
      setSettings(loaded);
      setSettingIds(ids);
      setSavedSecrets(hasSecret);
    });
    settingsService
      .getIntegrationStatus()
      .then((status) => {
        if (active) setIntegrationStatus(status);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const saveSettings = async () => {
    setIsSaving(true);
    setVerifyResult(null);
    try {
      const { ids: updatedIds, hasSecret: updatedSecrets } =
        await settingsService.saveSettings(settings, settingIds, savedSecrets);
      setSettingIds(updatedIds);
      setSavedSecrets(updatedSecrets);
      await refreshStatus();
      setSaveToast(true);
      setTimeout(() => setSaveToast(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const verifySettings = async () => {
    setIsVerifying(true);
    try {
      const result = await settingsService.verifySettings();
      setVerifyResult(result);
      await refreshStatus();
      return result;
    } finally {
      setIsVerifying(false);
    }
  };

  const resetSettings = () => {
    const defaults = settingsService.resetSettings();
    setSettings(defaults);
    setVerifyResult(null);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  const toggleTokenVisibility = (key: "jira" | "github") => {
    setShowTokens((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return {
    settings,
    setSettings,
    savedSecrets,
    showTokens,
    saveToast,
    isSaving,
    integrationStatus,
    verifyResult,
    isVerifying,
    saveSettings,
    verifySettings,
    refreshStatus,
    resetSettings,
    toggleTokenVisibility,
  };
}
