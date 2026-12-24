"use client";

import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t } from "@/i18n/messages";
import "@/i18n/namespaces/nextgen-actions";
import { formatInteger } from "@/i18n/format";
import { useEffect, useState } from "react";
import NextGenContractWriteStatus from "../NextGenContractWriteStatus";
import { useCoreContractWrite } from "../nextgen_helpers";
import {
  Col,
  Container,
  Form,
  NextGenAdminHeadingRow,
  Row,
} from "./NextGenAdminShared";
import { NextGenAdminSubmit } from "./NextGenAdminSubmit";

interface Props {
  close: () => void;
}

export default function NextGenAdminUpdateImagesAttributes(
  props: Readonly<Props>
) {
  const locale = useBrowserLocale();
  const [tokenIds, setTokenIds] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [attributes, setAttributes] = useState<string[]>([]);

  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const contractWrite = useCoreContractWrite(
    "updateImagesAndAttributes",
    () => {
      setSubmitting(false);
      setLoading(false);
    }
  );

  function submit() {
    setLoading(true);
    contractWrite.reset();
    const errors = [];
    if (tokenIds.length === 0) {
      errors.push(t(locale, "nextgenActions.admin.form.required.ids"));
    }
    if (images.length === 0) {
      errors.push(t(locale, "nextgenActions.admin.form.required.images"));
    }
    if (attributes.length === 0) {
      errors.push(t(locale, "nextgenActions.admin.form.required.attributes"));
    }
    if (
      tokenIds.length !== images.length ||
      tokenIds.length !== attributes.length ||
      images.length !== attributes.length
    ) {
      errors.push(t(locale, "nextgenActions.admin.form.required.imageEntries"));
    }

    if (errors.length > 0) {
      setErrors(errors);
      setLoading(false);
    } else {
      setErrors([]);
      setSubmitting(true);
    }
  }

  useEffect(() => {
    if (submitting) {
      contractWrite.writeContract({
        ...contractWrite.params,
        args: [tokenIds.map((tId) => parseInt(tId)), images, attributes],
      });
    }
  }, [submitting]);

  useEffect(() => {
    if (contractWrite.isSuccess || contractWrite.isError) {
      setLoading(false);
      setSubmitting(false);
    }
  }, [contractWrite.isSuccess || contractWrite.isError]);

  return (
    <Container className="!tw-p-0">
      <NextGenAdminHeadingRow
        close={props.close}
        title={t(locale, "nextgenActions.admin.form.updateImages")}
      />
      <Row className="tw-pt-4">
        <Col>
          <Form>
            <Form.Group className="tw-mb-4">
              <Form.Label>
                {t(locale, "nextgenActions.admin.form.ids")}{" "}
                {tokenIds.length > 0 &&
                  `x${formatInteger(locale, tokenIds.length)}`}
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder={t(locale, "nextgenActions.admin.form.line")}
                value={tokenIds.join("\n")}
                onChange={(e) => {
                  if (e.target.value) {
                    setTokenIds(e.target.value.split("\n"));
                  } else {
                    setTokenIds([]);
                  }
                }}
              />
            </Form.Group>
            <Form.Group className="tw-mb-4">
              <Form.Label>
                {t(locale, "nextgenActions.admin.form.images")}{" "}
                {images.length > 0 &&
                  `x${formatInteger(locale, images.length)}`}
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder={t(locale, "nextgenActions.admin.form.line")}
                value={images.join("\n")}
                onChange={(e) => {
                  if (e.target.value) {
                    setImages(e.target.value.split("\n"));
                  } else {
                    setImages([]);
                  }
                }}
              />
            </Form.Group>
            <Form.Group className="tw-mb-4">
              <Form.Label>
                {t(locale, "nextgenActions.admin.form.attributes")}{" "}
                {attributes.length > 0 &&
                  `x${formatInteger(locale, attributes.length)}`}
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder={t(locale, "nextgenActions.admin.form.line")}
                value={attributes.join("\n")}
                onChange={(e) => {
                  if (e.target.value) {
                    setAttributes(e.target.value.split("\n"));
                  } else {
                    setAttributes([]);
                  }
                }}
              />
            </Form.Group>
            <NextGenAdminSubmit
              errors={errors}
              loading={loading}
              submitting={submitting}
              onSubmit={() => {
                setLoading(true);
                submit();
              }}
            />
          </Form>
          <NextGenContractWriteStatus
            isLoading={contractWrite.isLoading}
            hash={contractWrite.data}
            error={contractWrite.error}
          />
        </Col>
      </Row>
    </Container>
  );
}
