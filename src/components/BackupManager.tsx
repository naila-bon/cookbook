import { useRef, useState } from "react";
import { Button, HStack, Text } from "@chakra-ui/react";
import {
  exportDatabase,
  downloadBackup,
  importDatabase,
} from "@/lib/db";

export const BackupManager = () => {
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    setLoading(true);

    try {
      const json = await exportDatabase();

      downloadBackup(json);

      console.log("☁️ Backup exported");
    } catch (err) {
      console.error("Backup export failed", err);
    } finally {
      setLoading(false);
    }
  };


  const handleImport = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setLoading(true);

    try {
      await importDatabase(file);

      console.log("☁️ Backup restored");

      window.location.reload();

    } catch (err) {
      console.error("Backup import failed", err);
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  };


  return (
    <HStack
      position="fixed"
      top={4}
      right={4}
      bg="surface"
      borderWidth="1px"
      borderColor="subtle"
      borderRadius="xl"
      px={3}
      py={2}
      gap={3}
      zIndex={9999}
      shadow="md"
      opacity={0.8}
      _hover={{
        opacity: 1,
      }}
    >

      <Text
        fontSize="xs"
        fontWeight="700"
        color="accent"
      >
        ☁ BACKUP
      </Text>


      <Button
        size="xs"
        bg="accent"
        color="white"
        loading={loading}
        onClick={handleExport}
        _hover={{
          bg: "action",
        }}
      >
        Export
      </Button>


      <Button
        size="xs"
        variant="outline"
        borderColor="accent"
        color="accent"
        loading={loading}
        onClick={() =>
          inputRef.current?.click()
        }
        _hover={{
          bg: "accent/10",
        }}
      >
        Import
      </Button>


      <input
        ref={inputRef}
        type="file"
        accept=".json"
        hidden
        onChange={handleImport}
      />

    </HStack>
  );
}