import { css } from "styled-components";
import {
  FileDropBox,
  FileDropBoxProps,
  OnCompleteFunctionArgs,
  OnFileDroppedFunctionArgs,
} from "./../../components/file-drop-box";
import { Table } from "./../../components/table";
import { useState } from "react";
import { RiDeleteBin2Fill } from "@remixicon/react";

describe("FileDropBox", () => {
  function ProductFileDropbox(props?: FileDropBoxProps) {
    const [files, setFiles] = useState<File[]>([]);

    const onFileDropped = async ({
      error,
      files,
      setProgressLabel,
      succeed,
    }: OnFileDroppedFunctionArgs) => {
      const file = files[0];
      setFiles((prev) => [...prev, file]);
      setProgressLabel(`Uploading ${file.name}`);

      return new Promise<void>((resolve) => {
        let progress = 0;
        const interval = setInterval(() => {
          progress += 20;

          if (progress >= 100) {
            clearInterval(interval);
            if (file === null) {
              error(file, `file ${file.name} is not uploaded`);
            } else {
              succeed(file);
            }
            setProgressLabel(`Uploaded ${files[0].name}`);
            resolve();
          }
        }, 300);
      });
    };

    const onComplete = async ({
      failedFiles,
      setProgressLabel,
      succeedFiles,
      hideProgressLabel,
      showUploaderForm,
    }: OnCompleteFunctionArgs) => {
      console.log(succeedFiles, "This is succeedFiles");
      console.log(failedFiles, "This is failedFiles");
      await setProgressLabel(
        `Upload complete! Success: ${succeedFiles.length}, Failed: ${failedFiles.length}`
      );
      await hideProgressLabel();
      await showUploaderForm();
    };

    return (
      <FileDropBox
        onFileDropped={onFileDropped}
        onComplete={onComplete}
        {...props}
      >
        <Table
          styles={{
            containerStyle: css`
              ${files.length === 0 &&
              css`
                display: none;
              `}
            `,
          }}
          columns={[
            {
              id: "file_name",
              caption: "File Name",
            },
            {
              id: "date",
              caption: "Date",
            },
          ]}
        >
          {files.map((props) => (
            <Table.Row
              actions={(id) => [
                {
                  caption: "Delete",
                  icon: { image: RiDeleteBin2Fill },
                  onClick: () => {
                    if (id) {
                      setFiles((prev) => prev.filter((val) => val.name !== id));
                    }
                  },
                },
              ]}
              rowId={props.name}
              content={[
                props.name,
                new Date(props.lastModified).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "2-digit",
                }),
              ]}
            />
          ))}
        </Table>
      </FileDropBox>
    );
  }

  context("multiple", () => {
    const firstFile = {
      contents: Cypress.Buffer.from("first"),
      fileName: "first.txt",
    };
    const secondFile = {
      contents: Cypress.Buffer.from("second"),
      fileName: "second.txt",
    };

    context("when not given", () => {
      it("lets the browser pick several files", () => {
        cy.mount(<ProductFileDropbox />);

        cy.get("input[type=file]").should("have.attr", "multiple");
      });
    });

    context("when false", () => {
      it("lets the browser pick only one file", () => {
        cy.mount(<ProductFileDropbox multiple={false} />);

        cy.get("input[type=file]").should("not.have.attr", "multiple");
      });

      it("takes only the first of several dropped files", () => {
        const onFileDropped = cy.spy().as("onFileDropped");

        cy.mount(
          <FileDropBox multiple={false} onFileDropped={onFileDropped} />
        );

        cy.findByLabelText("file-drop-box-area").selectFile(
          [firstFile, secondFile],
          { action: "drag-drop" }
        );

        cy.get("@onFileDropped").should("have.been.calledOnce");
      });
    });
  });

  context("cursor", () => {
    it("shows a pointer over the clickable drop area", () => {
      cy.mount(<FileDropBox />);

      cy.findByLabelText("file-drop-box-area").should(
        "have.css",
        "cursor",
        "pointer"
      );
    });

    it("keeps the not-allowed cursor when disabled", () => {
      cy.mount(<FileDropBox disabled />);

      cy.findByLabelText("file-drop-box-area").should(
        "have.css",
        "cursor",
        "not-allowed"
      );
    });
  });

  context("placeholder", () => {
    context("when given ReactNode", () => {
      it("renders the ReactNode placeholder", () => {
        cy.mount(
          <ProductFileDropbox
            placeholder={<div aria-label="test">Tester</div>}
          />
        );

        cy.findByLabelText("test").should("have.text", "Tester");
      });
    });

    context("when given string", () => {
      it("renders the string placeholder", () => {
        cy.mount(<ProductFileDropbox placeholder="test" />);

        cy.findByLabelText("file-drop-box-placeholder").should(
          "have.text",
          "test"
        );
      });
    });
  });

  context("description", () => {
    context("when given ReactNode", () => {
      it("renders the ReactNode description", () => {
        cy.mount(
          <ProductFileDropbox
            description={<div aria-label="test">Tester</div>}
          />
        );

        cy.findByLabelText("test").should("have.text", "Tester");
      });
    });

    context("when given string", () => {
      it("renders the string description", () => {
        cy.mount(<ProductFileDropbox description="test" />);

        cy.findByLabelText("file-drop-box-description").should(
          "have.text",
          "test"
        );
      });
    });

    context("when not given", () => {
      it("renders the default description", () => {
        cy.mount(<ProductFileDropbox />);

        cy.findByLabelText("file-drop-box-description").should(
          "contain.text",
          "Select some files"
        );

        cy.findByLabelText("file-drop-box-description").should(
          "contain.text",
          "from your computer"
        );
      });
    });
  });

  context("children", () => {
    context("when click on the children area", () => {
      function FileDropBoxContent() {
        const [files, setFiles] = useState<File[]>([]);

        const onFileDropped = async ({
          error,
          files,
          setProgressLabel,
          succeed,
        }: OnFileDroppedFunctionArgs) => {
          const file = files[0];
          setFiles((prev) => [...prev, file]);
          setProgressLabel(`Uploading ${file.name}`);

          return new Promise<void>((resolve) => {
            let progress = 0;
            const interval = setInterval(() => {
              progress += 20;

              if (progress >= 100) {
                clearInterval(interval);
                if (file === null) {
                  error(file, `file ${file.name} is not uploaded`);
                } else {
                  succeed(file);
                }
                setProgressLabel(`Uploaded ${files[0].name}`);
                resolve();
              }
            }, 300);
          });
        };

        const onComplete = async ({
          failedFiles,
          setProgressLabel,
          succeedFiles,
          hideProgressLabel,
          showUploaderForm,
        }: OnCompleteFunctionArgs) => {
          console.log(succeedFiles, "This is succeedFiles");
          console.log(failedFiles, "This is failedFiles");
          await setProgressLabel(
            `Upload complete! Success: ${succeedFiles.length}, Failed: ${failedFiles.length}`
          );
          await hideProgressLabel();
          await showUploaderForm();
        };

        return (
          <FileDropBox onFileDropped={onFileDropped} onComplete={onComplete}>
            <Table
              styles={{
                containerStyle: css`
                  ${files.length === 0 &&
                  css`
                    display: none;
                  `}
                `,
              }}
              columns={[
                {
                  id: "file_name",
                  caption: "File Name",
                },
                {
                  id: "date",
                  caption: "Date",
                },
              ]}
            >
              {files.map((props) => (
                <Table.Row
                  actions={(id) => [
                    {
                      caption: "Delete",
                      icon: { image: RiDeleteBin2Fill },
                      onClick: () => {
                        if (id) {
                          setFiles((prev) =>
                            prev.filter((val) => val.name !== id)
                          );
                        }
                      },
                    },
                  ]}
                  rowId={props.name}
                  content={[
                    props.name,
                    new Date(props.lastModified).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "2-digit",
                    }),
                  ]}
                />
              ))}
            </Table>
          </FileDropBox>
        );
      }

      it("should not open file picker", () => {
        cy.mount(<FileDropBoxContent />);
        cy.findByLabelText("file-drop-box-area").selectFile(
          [
            "test/fixtures/test-images/sample-1.jpg",
            "test/fixtures/test-images/sample-2.jpg",
          ],
          {
            action: "drag-drop",
            force: true,
          }
        );
        cy.wait(1000);

        cy.findByLabelText("file-drop-box-area").then(($input) => {
          cy.spy($input[0], "click").as("fileClick");
        });
        cy.findByText("sample-1.jpg").should("be.visible").click();
        cy.findByText("sample-2.jpg").should("be.visible").click();

        cy.get("@fileClick").should("not.have.been.called");
      });
    });
  });

  context("onComplete", () => {
    context("when hide progress", () => {
      const onFileDropped = async ({
        error,
        files,
        setProgressLabel,
        succeed,
      }: OnFileDroppedFunctionArgs) => {
        const file = files[0];
        setProgressLabel(`Uploading ${file.name}`);

        return new Promise<void>((resolve) => {
          let progress = 0;
          const interval = setInterval(() => {
            progress += 20;

            if (progress >= 100) {
              clearInterval(interval);
              if (file === null) {
                error(file, `file ${file.name} is not uploaded`);
              } else {
                succeed(file);
              }
              setProgressLabel(`Uploaded ${files[0].name}`);
              resolve();
            }
          }, 300);
        });
      };

      const onComplete = async ({
        failedFiles,
        setProgressLabel,
        succeedFiles,
        hideProgressLabel,
      }: OnCompleteFunctionArgs) => {
        console.log(succeedFiles, "This is succeedFiles");
        console.log(failedFiles, "This is failedFiles");
        await setProgressLabel(
          `Upload complete! Success: ${succeedFiles.length}, Failed: ${failedFiles.length}`
        );
        await hideProgressLabel();
      };
      it("should hide component", () => {
        cy.mount(
          <FileDropBox onFileDropped={onFileDropped} onComplete={onComplete} />
        );
        cy.findByLabelText("file-drop-box-area").selectFile(
          [
            "test/fixtures/test-images/sample-1.jpg",
            "test/fixtures/test-images/sample-2.jpg",
          ],
          {
            action: "drag-drop",
            force: true,
          }
        );
        cy.wait(600);
        cy.findByLabelText("file-drop-box-container").should(
          "have.css",
          "display",
          "none"
        );
      });

      context("when show up", () => {
        const onFileDropped = async ({
          error,
          files,
          setProgressLabel,
          succeed,
        }: OnFileDroppedFunctionArgs) => {
          const file = files[0];
          setProgressLabel(`Uploading ${file.name}`);

          return new Promise<void>((resolve) => {
            let progress = 0;
            const interval = setInterval(() => {
              progress += 20;

              if (progress >= 100) {
                clearInterval(interval);
                if (file === null) {
                  error(file, `file ${file.name} is not uploaded`);
                } else {
                  succeed(file);
                }
                setProgressLabel(`Uploaded ${files[0].name}`);
                resolve();
              }
            }, 300);
          });
        };

        const onComplete = async ({
          failedFiles,
          setProgressLabel,
          succeedFiles,
          hideProgressLabel,
          showUploaderForm,
        }: OnCompleteFunctionArgs) => {
          console.log(succeedFiles, "This is succeedFiles");
          console.log(failedFiles, "This is failedFiles");
          await setProgressLabel(
            `Upload complete! Success: ${succeedFiles.length}, Failed: ${failedFiles.length}`
          );
          await hideProgressLabel();

          return new Promise<void>(() => {
            setTimeout(() => {
              showUploaderForm();
            }, 300);
          });
        };
        it("should show upload again", () => {
          cy.mount(
            <FileDropBox
              onFileDropped={onFileDropped}
              onComplete={onComplete}
            />
          );
          cy.findByLabelText("file-drop-box-area").selectFile(
            [
              "test/fixtures/test-images/sample-1.jpg",
              "test/fixtures/test-images/sample-2.jpg",
            ],
            {
              action: "drag-drop",
              force: true,
            }
          );
          cy.wait(600);
          cy.findByLabelText("file-drop-box-container").should(
            "have.css",
            "display",
            "none"
          );
          cy.wait(600);
          cy.findByLabelText("file-drop-box-container").should(
            "have.css",
            "display",
            "flex"
          );
        });
      });
    });
  });

  context("with style", () => {
    context("when given on condition success", () => {
      const onFileDropped = async ({
        error,
        files,
        setProgressLabel,
        succeed,
      }: OnFileDroppedFunctionArgs) => {
        const file = files[0];
        setProgressLabel(`Uploading ${file.name}`);

        return new Promise<void>((resolve) => {
          let progress = 0;
          const interval = setInterval(() => {
            progress += 20;

            if (progress >= 100) {
              clearInterval(interval);
              if (file === null) {
                error(file, `file ${file.name} is not uploaded`);
              } else {
                succeed(file);
              }
              setProgressLabel(`Uploaded ${files[0].name}`);
              resolve();
            }
          }, 300);
        });
      };

      const onComplete = async ({
        failedFiles,
        setProgressLabel,
        succeedFiles,
      }: OnCompleteFunctionArgs) => {
        console.log(succeedFiles, "This is succeedFiles");
        console.log(failedFiles, "This is failedFiles");
        await setProgressLabel(
          `Upload complete! Success: ${succeedFiles.length}, Failed: ${failedFiles.length}`
        );
      };
      it("should render style", () => {
        cy.mount(
          <FileDropBox
            styles={{
              successStyle: css`
                padding: 30px;
                border: 1px solid red;
              `,
            }}
            onFileDropped={onFileDropped}
            onComplete={onComplete}
          />
        );
        cy.findByLabelText("file-drop-box-area").selectFile(
          [
            "test/fixtures/test-images/sample-1.jpg",
            "test/fixtures/test-images/sample-2.jpg",
          ],
          {
            action: "drag-drop",
            force: true,
          }
        );
        cy.findByLabelText("file-drop-box-area")
          .should("not.have.css", "padding", "30px")
          .and("not.have.css", "border", "1px solid rgb(255, 0, 0)");
        cy.wait(600);
        cy.findByLabelText("file-drop-box-area")
          .should("have.css", "padding", "30px")
          .and("have.css", "border", "1px solid rgb(255, 0, 0)");
      });
    });

    context("when idle", () => {
      const onFileDropped = async ({
        error,
        files,
        setProgressLabel,
        succeed,
      }: OnFileDroppedFunctionArgs) => {
        const file = files[0];
        setProgressLabel(`Uploading ${file.name}`);

        return new Promise<void>((resolve) => {
          let progress = 0;
          const interval = setInterval(() => {
            progress += 20;

            if (progress >= 100) {
              clearInterval(interval);
              if (file === null) {
                error(file, `file ${file.name} is not uploaded`);
              } else {
                succeed(file);
              }
              setProgressLabel(`Uploaded ${files[0].name}`);
              resolve();
            }
          }, 300);
        });
      };

      const onComplete = async ({
        failedFiles,
        setProgressLabel,
        succeedFiles,
      }: OnCompleteFunctionArgs) => {
        console.log(failedFiles, "This is failedFiles");
        await setProgressLabel(
          `Upload complete! Success: ${succeedFiles.length}, Failed: ${failedFiles.length}`
        );
      };
      it("should render style", () => {
        cy.mount(
          <FileDropBox
            styles={{
              dragOverStyle: css`
                padding: 30px;
                border: 1px solid red;
              `,
            }}
            onFileDropped={onFileDropped}
            onComplete={onComplete}
          />
        );

        cy.findByLabelText("file-drop-box-area")
          .should("have.css", "padding", "30px")
          .and("have.css", "border", "1px solid rgb(255, 0, 0)");
      });
    });
  });
});
