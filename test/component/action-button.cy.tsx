import { NavTab, NavTabTab } from "./../../components/nav-tab";
import { Card } from "./../../components/card";
import { ActionButton } from "./../../components/action-button";
import {
  RiAddBoxLine,
  RiAtLine,
  RiCheckLine,
  RiClipboardFill,
  RiDeleteBin2Line,
  RiForbid2Line,
  RiInboxArchiveLine,
  RiSearchLine,
  RiShieldLine,
  RiSpam2Line,
} from "@remixicon/react";
import { List, ListGroupContent } from "./../../components/list";
import { css } from "styled-components";
import { TipMenuItemProps } from "./../../components/tip-menu";
import { TableColumn, Table, TableAction } from "./../../components/table";
import { ReactNode, useState } from "react";

describe("ActionButton", () => {
  context("isLoading", () => {
    it("shows a spinner on the button", () => {
      cy.mount(
        <ActionButton caption="Run" icon={{ image: RiCheckLine }} isLoading />
      );
      cy.findByLabelText("action-button")
        .findByLabelText("loading-spinner")
        .should("exist");
    });

    it("shows no spinner unless loading", () => {
      cy.mount(<ActionButton caption="Run" icon={{ image: RiCheckLine }} />);
      cy.findByLabelText("loading-spinner").should("not.exist");
    });

    it("shows a spinner on a card's header action", () => {
      cy.mount(
        <Card
          title="Editor"
          headerActions={[{ caption: "Run", isLoading: true }]}
        >
          Content
        </Card>
      );
      cy.findByLabelText("action-button")
        .findByLabelText("loading-spinner")
        .should("exist");
    });
  });

  context("card", () => {
    context("when given pressed", () => {
      function CardComponent() {
        const [isPressed, setIsPressed] = useState(true);

        return (
          <Card
            title="This is title"
            subtitle="This is subtitle"
            headerActions={[
              {
                caption: "Button",
                variant: "primary",
                className: "card-button-in-header",
                pressed: isPressed,
                onClick: () => setIsPressed((prev) => !prev),
              },
            ]}
          >
            Test
          </Card>
        );
      }
      it("should render button with pressed", () => {
        cy.mount(<CardComponent />);

        cy.findAllByLabelText("action-button")
          .eq(0)
          .should("have.css", "background-color", "rgb(42, 115, 195)");
      });

      context("when pressing the button", () => {
        it("should render properly unpressed button", () => {
          cy.mount(<CardComponent />);
          cy.findAllByLabelText("action-button")
            .eq(0)
            .should("have.css", "background-color", "rgb(42, 115, 195)")
            .and("have.css", "border-width", "1px");

          cy.findByText("Button").click();
          cy.wait(300);

          cy.findAllByLabelText("action-button")
            .eq(0)
            .should("have.css", "background-color", "rgb(86, 154, 236)")
            .and("have.css", "border-width", "1px");
        });
      });
    });

    context("when given className", () => {
      it("should render the class", () => {
        function CardComponent() {
          return (
            <Card
              title="This is title"
              subtitle="This is subtitle"
              headerActions={[
                {
                  caption: "Button",
                  variant: "primary",
                  className: "card-button-in-header",
                },
              ]}
            >
              Test
            </Card>
          );
        }
        cy.mount(<CardComponent />);

        cy.findAllByLabelText("action-button")
          .eq(0)
          .parent()
          .should("have.class", "card-button-in-header");
      });
    });

    context("when given variant", () => {
      it("should render button with variant", () => {
        function CardComponent() {
          return (
            <Card
              title="This is title"
              subtitle="This is subtitle"
              headerActions={[
                {
                  caption: "Button",
                  variant: "primary",
                },
              ]}
            >
              Test
            </Card>
          );
        }
        cy.mount(<CardComponent />);

        cy.findAllByLabelText("action-button")
          .eq(0)
          .should("have.css", "background-color", "rgb(86, 154, 236)");
      });
    });

    context("with subMenu", () => {
      context("with caret", () => {
        it("should render button with 0px radius top-right and bottom-right", () => {
          function CardComponent() {
            return (
              <Card
                title="This is title"
                subtitle="This is subtitle"
                headerActions={[
                  {
                    caption: "Button",
                    variant: "primary",
                    subMenu: ({ list }) => list(LIST_OPTIONS),
                  },
                ]}
              >
                Test
              </Card>
            );
          }
          cy.mount(<CardComponent />);

          cy.findAllByLabelText("action-button")
            .eq(0)
            .should("have.css", "border-top-right-radius", "0px")
            .and("have.css", "border-bottom-right-radius", "0px");
        });
      });

      context("with self", () => {
        it("should render button with 6px radius top-right and bottom-right", () => {
          function CardComponent() {
            return (
              <Card
                title="This is title"
                subtitle="This is subtitle"
                headerActions={[
                  {
                    showSubMenuOn: "self",
                    caption: "Button",
                    variant: "primary",
                    subMenu: ({ list }) => list(LIST_OPTIONS),
                  },
                ]}
              >
                Test
              </Card>
            );
          }
          cy.mount(<CardComponent />);

          cy.findAllByLabelText("action-button")
            .eq(0)
            .should("have.css", "border-top-right-radius", "6px")
            .and("have.css", "border-bottom-right-radius", "6px");
        });
      });

      context("when given variant", () => {
        it("should render button with variant", () => {
          function CardComponent() {
            return (
              <Card
                title="This is title"
                subtitle="This is subtitle"
                headerActions={[
                  {
                    caption: "Button",
                    variant: "primary",
                    subMenu: ({ list }) => list(LIST_OPTIONS),
                  },
                ]}
              >
                Test
              </Card>
            );
          }
          cy.mount(<CardComponent />);

          cy.findAllByLabelText("action-button")
            .eq(0)
            .should("have.css", "background-color", "rgb(86, 154, 236)");
          cy.findAllByLabelText("button-toggle")
            .eq(0)
            .should("have.css", "background-color", "rgb(86, 154, 236)");
        });
      });
    });
  });

  context("nav-tab", () => {
    context("when given pressed", () => {
      function NavTabComponent() {
        const [isPressed, setIsPressed] = useState(true);

        return (
          <NavTab
            actions={[
              {
                caption: "Add",
                icon: { image: RiAddBoxLine },
                variant: "secondary",
                pressed: isPressed,
                onClick: () => setIsPressed((prev) => !prev),
              },
            ]}
            tabs={TABS_ITEMS}
            activeTab={"2"}
          />
        );
      }
      it("should render nav-tab button with pressed", () => {
        cy.mount(<NavTabComponent />);

        cy.findAllByLabelText("action-button")
          .eq(2)
          .should("have.css", "background-color", "rgb(179, 179, 179)");
      });

      context("when pressing the button", () => {
        it("should render properly unpressed button", () => {
          cy.mount(<NavTabComponent />);
          cy.findAllByLabelText("action-button")
            .eq(2)
            .should("have.css", "background-color", "rgb(179, 179, 179)")
            .and("have.css", "border-width", "1px 1px 2px");

          cy.findAllByLabelText("action-button").eq(2).click();

          cy.wait(300);

          cy.findAllByLabelText("action-button")
            .eq(2)
            .should("have.css", "background-color", "rgb(236, 236, 236)")
            .and("have.css", "border-width", "1px 1px 2px");
        });
      });
    });

    context("when given className", () => {
      it("should render the class", () => {
        function NavTabComponent() {
          return (
            <NavTab
              actions={[
                {
                  caption: "Add",
                  icon: { image: RiAddBoxLine },
                  onClick: () => {
                    console.log(`Add button was clicked`);
                  },
                  variant: "secondary",
                  className: "nav-tab-actions",
                },
              ]}
              tabs={TABS_ITEMS}
              activeTab={"2"}
            />
          );
        }
        cy.mount(<NavTabComponent />);

        cy.findAllByLabelText("action-button")
          .eq(2)
          .parent()
          .should("have.class", "nav-tab-actions");
      });
    });

    context("when given variant", () => {
      it("should render button with variant", () => {
        function NavTabComponent() {
          return (
            <NavTab
              actions={[
                {
                  caption: "Add",
                  icon: { image: RiAddBoxLine },
                  onClick: () => {
                    console.log(`Add button was clicked`);
                  },
                  variant: "secondary",
                },
              ]}
              tabs={TABS_ITEMS}
              activeTab={"2"}
            />
          );
        }
        cy.mount(<NavTabComponent />);

        cy.findAllByLabelText("action-button")
          .eq(2)
          .should("have.css", "background-color", "rgb(236, 236, 236)");
      });
    });

    context("with subMenu", () => {
      context("with caret", () => {
        it("should render button with 0px radius top-right and bottom-right", () => {
          function NavTabComponent() {
            return (
              <NavTab
                actions={[
                  {
                    caption: "Add",
                    icon: { image: RiAddBoxLine },
                    onClick: () => {
                      console.log(`Add button was clicked`);
                    },
                    variant: "secondary",
                    subMenu: ({ list }) => list(LIST_OPTIONS),
                    showSubMenuOn: "caret",
                  },
                ]}
                tabs={TABS_ITEMS}
                activeTab={"2"}
              />
            );
          }
          cy.mount(<NavTabComponent />);

          cy.findAllByLabelText("action-button")
            .eq(2)
            .should("have.css", "border-top-right-radius", "0px")
            .and("have.css", "border-bottom-right-radius", "0px");
        });
      });

      context("with self", () => {
        it("should render button with 6px radius top-right and bottom-right", () => {
          function NavTabComponent() {
            return (
              <NavTab
                actions={[
                  {
                    caption: "Add",
                    icon: { image: RiAddBoxLine },
                    onClick: () => {
                      console.log(`Add button was clicked`);
                    },
                    variant: "secondary",
                    subMenu: ({ list }) => list(LIST_OPTIONS),
                    showSubMenuOn: "self",
                  },
                ]}
                tabs={TABS_ITEMS}
                activeTab={"2"}
              />
            );
          }
          cy.mount(<NavTabComponent />);

          cy.findAllByLabelText("action-button")
            .eq(2)
            .should("have.css", "border-top-right-radius", "6px")
            .and("have.css", "border-bottom-right-radius", "6px");
        });
      });

      context("when given variant", () => {
        it("should render button with variant", () => {
          function NavTabComponent() {
            return (
              <NavTab
                actions={[
                  {
                    caption: "Add",
                    icon: { image: RiAddBoxLine },
                    onClick: () => {
                      console.log(`Add button was clicked`);
                    },
                    variant: "secondary",
                    subMenu: ({ list }) => list(LIST_OPTIONS),
                  },
                ]}
                tabs={TABS_ITEMS}
                activeTab={"2"}
              />
            );
          }
          cy.mount(<NavTabComponent />);

          cy.findAllByLabelText("action-button")
            .eq(2)
            .should("have.css", "background-color", "rgb(236, 236, 236)");

          cy.findAllByLabelText("button-toggle")
            .eq(0)
            .should("have.css", "background-color", "rgb(236, 236, 236)");
        });
      });
    });
  });

  context("list", () => {
    context("when given pressed", () => {
      function ListComponent() {
        const [isPressed, setIsPressed] = useState(true);

        return (
          <List
            styles={{
              containerStyle: css`
                padding: 16px;
                min-width: 400px;
              `,
            }}
          >
            {LIST_GROUPS.map((group, index) => {
              return (
                <List.Group
                  key={index}
                  id={group.id}
                  subtitle={group.subtitle}
                  title={group.title}
                  actions={[
                    {
                      pressed: isPressed,
                      caption: "Back",
                      onClick: () => setIsPressed((prev) => !prev),
                    },
                  ]}
                >
                  {group.items.map((list, i) => (
                    <List.Item
                      key={i}
                      openable={list.openable}
                      id={list.id}
                      subtitle={list.subtitle}
                      title={list.title}
                      groupId={group.id}
                      leftSideContent={({ badge }) =>
                        badge(list.leftSideContent as ReactNode, {
                          withStyle: css`
                            background-color: #488cac;
                            color: white;
                            min-width: 30px;
                            max-width: 30px;
                          `,
                        })
                      }
                    >
                      {list.children}
                    </List.Item>
                  ))}
                </List.Group>
              );
            })}
          </List>
        );
      }
      it("should render list button with pressed", () => {
        cy.mount(<ListComponent />);

        cy.findAllByLabelText("action-button")
          .eq(0)
          .should("have.css", "background-color", "rgb(207, 207, 207)");
      });

      context("when pressing the button", () => {
        it("should render properly unpressed button", () => {
          cy.mount(<ListComponent />);

          cy.findAllByLabelText("action-button")
            .eq(0)
            .should("have.css", "background-color", "rgb(207, 207, 207)")
            .and("have.css", "border-width", "1px");

          cy.findAllByLabelText("action-button").eq(0).click();
          cy.wait(300);

          cy.findAllByLabelText("action-button")
            .eq(0)
            .should("have.css", "background-color", "rgba(0, 0, 0, 0)")
            .and("have.css", "border-width", "1px");
        });
      });
    });

    context("when given className", () => {
      it("should render the class", () => {
        function ListComponent() {
          return (
            <List
              styles={{
                containerStyle: css`
                  padding: 16px;
                  min-width: 400px;
                `,
              }}
            >
              {LIST_GROUPS.map((group, index) => {
                return (
                  <List.Group
                    key={index}
                    id={group.id}
                    subtitle={group.subtitle}
                    title={group.title}
                    actions={[
                      {
                        className: "list-group-back-action",
                        caption: "Back",
                        onClick: () => {},
                      },
                    ].filter(Boolean)}
                  >
                    {group.items.map((list, i) => (
                      <List.Item
                        key={i}
                        openable={list.openable}
                        id={list.id}
                        subtitle={list.subtitle}
                        title={list.title}
                        groupId={group.id}
                        leftSideContent={({ badge }) =>
                          badge(list.leftSideContent as ReactNode, {
                            withStyle: css`
                              background-color: #488cac;
                              color: white;
                              min-width: 30px;
                              max-width: 30px;
                            `,
                          })
                        }
                      >
                        {list.children}
                      </List.Item>
                    ))}
                  </List.Group>
                );
              })}
            </List>
          );
        }
        cy.mount(<ListComponent />);

        cy.findAllByLabelText("action-button")
          .eq(0)
          .parent()
          .should("have.class", "list-group-back-action");
      });
    });

    context("when given variant", () => {
      it("should render button with variant", () => {
        function ListComponent() {
          return (
            <List
              styles={{
                containerStyle: css`
                  padding: 16px;
                  min-width: 400px;
                `,
              }}
            >
              {LIST_GROUPS.map((group, index) => {
                return (
                  <List.Group
                    key={index}
                    id={group.id}
                    subtitle={group.subtitle}
                    title={group.title}
                    actions={[
                      {
                        caption: "Back",
                        onClick: () => {},
                      },
                    ].filter(Boolean)}
                  >
                    {group.items.map((list, i) => (
                      <List.Item
                        key={i}
                        openable={list.openable}
                        id={list.id}
                        subtitle={list.subtitle}
                        title={list.title}
                        groupId={group.id}
                        leftSideContent={({ badge }) =>
                          badge(list.leftSideContent as ReactNode, {
                            withStyle: css`
                              background-color: #488cac;
                              color: white;
                              min-width: 30px;
                              max-width: 30px;
                            `,
                          })
                        }
                      >
                        {list.children}
                      </List.Item>
                    ))}
                  </List.Group>
                );
              })}
            </List>
          );
        }
        cy.mount(<ListComponent />);

        cy.findAllByLabelText("action-button")
          .eq(0)
          .should("have.css", "background-color", "rgba(0, 0, 0, 0)");
      });
    });

    context("with subMenu", () => {
      context("with caret", () => {
        it("should render button with 0px radius top-right and bottom-right", () => {
          function ListComponent() {
            return (
              <List
                styles={{
                  containerStyle: css`
                    padding: 16px;
                    min-width: 400px;
                  `,
                }}
              >
                {LIST_GROUPS.map((group, index) => {
                  return (
                    <List.Group
                      key={index}
                      id={group.id}
                      subtitle={group.subtitle}
                      title={group.title}
                      actions={[
                        {
                          caption: "Back",
                          onClick: () => {},
                          subMenu: ({ list }) => list(LIST_OPTIONS),
                        },
                      ].filter(Boolean)}
                    >
                      {group.items.map((list, i) => (
                        <List.Item
                          key={i}
                          openable={list.openable}
                          id={list.id}
                          subtitle={list.subtitle}
                          title={list.title}
                          groupId={group.id}
                          leftSideContent={({ badge }) =>
                            badge(list.leftSideContent as ReactNode, {
                              withStyle: css`
                                background-color: #488cac;
                                color: white;
                                min-width: 30px;
                                max-width: 30px;
                              `,
                            })
                          }
                        >
                          {list.children}
                        </List.Item>
                      ))}
                    </List.Group>
                  );
                })}
              </List>
            );
          }

          cy.mount(<ListComponent />);

          cy.findAllByLabelText("action-button")
            .eq(0)
            .should("have.css", "border-top-right-radius", "0px")
            .and("have.css", "border-bottom-right-radius", "0px");
        });
      });

      context("with self", () => {
        it("should render button with 6px radius top-right and bottom-right", () => {
          function ListComponent() {
            return (
              <List
                styles={{
                  containerStyle: css`
                    padding: 16px;
                    min-width: 400px;
                  `,
                }}
              >
                {LIST_GROUPS.map((group, index) => {
                  return (
                    <List.Group
                      key={index}
                      id={group.id}
                      subtitle={group.subtitle}
                      title={group.title}
                      actions={[
                        {
                          showSubMenuOn: "self",
                          caption: "Back",
                          onClick: () => {},
                          subMenu: ({ list }) => list(LIST_OPTIONS),
                        },
                      ]}
                    >
                      {group.items.map((list, i) => (
                        <List.Item
                          key={i}
                          openable={list.openable}
                          id={list.id}
                          subtitle={list.subtitle}
                          title={list.title}
                          groupId={group.id}
                          leftSideContent={({ badge }) =>
                            badge(list.leftSideContent as ReactNode, {
                              withStyle: css`
                                background-color: #488cac;
                                color: white;
                                min-width: 30px;
                                max-width: 30px;
                              `,
                            })
                          }
                        >
                          {list.children}
                        </List.Item>
                      ))}
                    </List.Group>
                  );
                })}
              </List>
            );
          }

          cy.mount(<ListComponent />);

          cy.findAllByLabelText("action-button")
            .eq(0)
            .should("have.css", "border-top-right-radius", "6px")
            .and("have.css", "border-bottom-right-radius", "6px");
        });
      });

      context("when given variant", () => {
        it("should render button with variant", () => {
          function ListComponent() {
            return (
              <List
                styles={{
                  containerStyle: css`
                    padding: 16px;
                    min-width: 400px;
                  `,
                }}
              >
                {LIST_GROUPS.map((group, index) => {
                  return (
                    <List.Group
                      key={index}
                      id={group.id}
                      subtitle={group.subtitle}
                      title={group.title}
                      actions={[
                        {
                          caption: "Back",
                          onClick: () => {},
                          subMenu: ({ list }) => list(LIST_OPTIONS),
                        },
                      ].filter(Boolean)}
                    >
                      {group.items.map((list, i) => (
                        <List.Item
                          key={i}
                          openable={list.openable}
                          id={list.id}
                          subtitle={list.subtitle}
                          title={list.title}
                          groupId={group.id}
                          leftSideContent={({ badge }) =>
                            badge(list.leftSideContent as ReactNode, {
                              withStyle: css`
                                background-color: #488cac;
                                color: white;
                                min-width: 30px;
                                max-width: 30px;
                              `,
                            })
                          }
                        >
                          {list.children}
                        </List.Item>
                      ))}
                    </List.Group>
                  );
                })}
              </List>
            );
          }
          cy.mount(<ListComponent />);

          cy.findAllByLabelText("action-button")
            .eq(0)
            .should("have.css", "background-color", "rgba(0, 0, 0, 0)");

          cy.findAllByLabelText("button-toggle")
            .eq(0)
            .should("have.css", "background-color", "rgba(0, 0, 0, 0)");
        });
      });
    });
  });

  context("table", () => {
    context("when given pressed", () => {
      function TableComponent() {
        const [isPressed, setIsPressed] = useState(true);

        const TOP_ACTIONS_WITH_PRESSED: TableAction[] = [
          {
            className: "table-delete-action",
            caption: "Delete",
            pressed: isPressed,
            icon: {
              image: RiDeleteBin2Line,
            },
            onClick: () => setIsPressed((prev) => !prev),
          },
          {
            caption: "Copy",
            icon: {
              image: RiClipboardFill,
            },
            onClick: () => {},
            subMenu: ({ list }) => list(LIST_OPTIONS),
            variant: "danger",
            styles: {
              dropdownStyle: css`
                min-width: 150px;
              `,
            },
          },
        ];

        const columns: TableColumn[] = [
          {
            id: "name",
            caption: "Name",
          },
          {
            id: "type",
            caption: "Type",
          },
        ];

        const TYPES_DATA = ["HTTP", "HTTPS", "TCP", "UDP", "QUIC"];

        const sampleRows = Array.from({ length: 20 }, (_, i) => {
          const type = TYPES_DATA[i % TYPES_DATA.length];
          return (
            <Table.Row
              rowId={`${type}`}
              key={i}
              content={[`Load Balancer ${i + 1}`, type]}
            />
          );
        });

        return (
          <Table
            selectable
            styles={{
              tableBodyStyle: css`
                max-height: 400px;
              `,
            }}
            columns={columns}
            actions={TOP_ACTIONS_WITH_PRESSED}
          >
            {sampleRows}
          </Table>
        );
      }
      it("should render table button with pressed", () => {
        cy.mount(<TableComponent />);

        cy.findAllByLabelText("action-button")
          .eq(0)
          .should("have.css", "background-color", "rgb(207, 207, 207)")
          .parent()
          .should("have.class", "table-delete-action");
      });

      context("when pressing the button", () => {
        it("should render properly unpressed button", () => {
          cy.mount(<TableComponent />);

          cy.findAllByLabelText("action-button")
            .eq(0)
            .should("have.css", "background-color", "rgb(207, 207, 207)")
            .and("have.css", "border-width", "1px");

          cy.findAllByLabelText("action-button").eq(0).click();
          cy.wait(300);

          cy.findAllByLabelText("action-button")
            .eq(0)
            .should("have.css", "background-color", "rgba(0, 0, 0, 0)")
            .and("have.css", "border-width", "1px");
        });
      });
    });

    context("when given className", () => {
      it("should render the class", () => {
        function TableComponent() {
          const columns: TableColumn[] = [
            {
              id: "name",
              caption: "Name",
            },
            {
              id: "type",
              caption: "Type",
            },
          ];

          const TYPES_DATA = ["HTTP", "HTTPS", "TCP", "UDP", "QUIC"];

          const sampleRows = Array.from({ length: 20 }, (_, i) => {
            const type = TYPES_DATA[i % TYPES_DATA.length];
            return (
              <Table.Row
                rowId={`${type}`}
                key={i}
                content={[`Load Balancer ${i + 1}`, type]}
              />
            );
          });

          return (
            <Table
              selectable
              styles={{
                tableBodyStyle: css`
                  max-height: 400px;
                `,
              }}
              columns={columns}
              actions={TOP_ACTIONS}
            >
              {sampleRows}
            </Table>
          );
        }
        cy.mount(<TableComponent />);

        cy.findAllByLabelText("action-button")
          .eq(0)
          .parent()
          .should("have.class", "table-delete-action");
      });
    });

    context("when given variant", () => {
      it("should render button with variant", () => {
        function TableComponent() {
          const columns: TableColumn[] = [
            {
              id: "name",
              caption: "Name",
            },
            {
              id: "type",
              caption: "Type",
            },
          ];

          const TYPES_DATA = ["HTTP", "HTTPS", "TCP", "UDP", "QUIC"];

          const sampleRows = Array.from({ length: 20 }, (_, i) => {
            const type = TYPES_DATA[i % TYPES_DATA.length];
            return (
              <Table.Row
                rowId={`${type}`}
                key={i}
                content={[`Load Balancer ${i + 1}`, type]}
              />
            );
          });

          return (
            <Table
              selectable
              styles={{
                tableBodyStyle: css`
                  max-height: 400px;
                `,
              }}
              columns={columns}
              actions={TOP_ACTIONS}
            >
              {sampleRows}
            </Table>
          );
        }
        cy.mount(<TableComponent />);

        cy.findAllByLabelText("action-button")
          .eq(0)
          .should("have.css", "background-color", "rgb(207, 207, 207)");
      });
    });

    context("with subMenu", () => {
      context("with caret", () => {
        it("should render button with 0px radius top-right and bottom-right", () => {
          function TableComponent() {
            const columns: TableColumn[] = [
              {
                id: "name",
                caption: "Name",
              },
              {
                id: "type",
                caption: "Type",
              },
            ];

            const TYPES_DATA = ["HTTP", "HTTPS", "TCP", "UDP", "QUIC"];

            const sampleRows = Array.from({ length: 20 }, (_, i) => {
              const type = TYPES_DATA[i % TYPES_DATA.length];
              return (
                <Table.Row
                  rowId={`${type}`}
                  key={i}
                  content={[`Load Balancer ${i + 1}`, type]}
                />
              );
            });

            return (
              <Table
                selectable
                styles={{
                  tableBodyStyle: css`
                    max-height: 400px;
                  `,
                }}
                columns={columns}
                actions={TOP_ACTIONS}
              >
                {sampleRows}
              </Table>
            );
          }
          cy.mount(<TableComponent />);

          cy.findAllByLabelText("action-button")
            .eq(1)
            .should("have.css", "border-top-right-radius", "0px")
            .and("have.css", "border-bottom-right-radius", "0px");
        });
      });

      context("with self", () => {
        it("should render button with 6px radius top-right and bottom-right", () => {
          function TableComponent() {
            const columns: TableColumn[] = [
              {
                id: "name",
                caption: "Name",
              },
              {
                id: "type",
                caption: "Type",
              },
            ];

            const TYPES_DATA = ["HTTP", "HTTPS", "TCP", "UDP", "QUIC"];

            const sampleRows = Array.from({ length: 20 }, (_, i) => {
              const type = TYPES_DATA[i % TYPES_DATA.length];
              return (
                <Table.Row
                  rowId={`${type}`}
                  key={i}
                  content={[`Load Balancer ${i + 1}`, type]}
                />
              );
            });

            return (
              <Table
                selectable
                styles={{
                  tableBodyStyle: css`
                    max-height: 400px;
                  `,
                }}
                columns={columns}
                actions={[
                  {
                    caption: "Copy",
                    icon: {
                      image: RiClipboardFill,
                    },
                    onClick: () => {},
                    subMenu: ({ list }) => list(LIST_OPTIONS),
                    variant: "danger",
                    showSubMenuOn: "self",
                    styles: {
                      dropdownStyle: css`
                        min-width: 150px;
                      `,
                    },
                  },
                ]}
              >
                {sampleRows}
              </Table>
            );
          }
          cy.mount(<TableComponent />);

          cy.findAllByLabelText("action-button")
            .eq(0)
            .should("have.css", "border-top-right-radius", "6px")
            .and("have.css", "border-bottom-right-radius", "6px");
        });
      });

      context("when given variant", () => {
        it("should render button with variant", () => {
          function TableComponent() {
            const columns: TableColumn[] = [
              {
                id: "name",
                caption: "Name",
              },
              {
                id: "type",
                caption: "Type",
              },
            ];

            const TYPES_DATA = ["HTTP", "HTTPS", "TCP", "UDP", "QUIC"];

            const sampleRows = Array.from({ length: 20 }, (_, i) => {
              const type = TYPES_DATA[i % TYPES_DATA.length];
              return (
                <Table.Row
                  rowId={`${type}`}
                  key={i}
                  content={[`Load Balancer ${i + 1}`, type]}
                />
              );
            });

            return (
              <Table
                selectable
                styles={{
                  tableBodyStyle: css`
                    max-height: 400px;
                  `,
                }}
                columns={columns}
                actions={TOP_ACTIONS}
              >
                {sampleRows}
              </Table>
            );
          }
          cy.mount(<TableComponent />);

          cy.findAllByLabelText("action-button")
            .eq(1)
            .should("have.css", "background-color", "rgb(206, 55, 93)");

          cy.findAllByLabelText("button-toggle")
            .eq(0)
            .should("have.css", "background-color", "rgb(206, 55, 93)");
        });
      });
    });
  });
});

const LIST_GROUPS: ListGroupContent[] = [
  {
    id: "employees",
    title: "Employees",
    items: [
      { id: "birthday", title: "Birthday", leftSideContent: 2 },
      { id: "new-hires", title: "New Hires", leftSideContent: 1 },
      {
        id: "terminated-employees",
        title: "Terminated Employees",
        leftSideContent: 0,
      },
      { id: "anniversaries", title: "Anniversaries", leftSideContent: 3 },
      { id: "promotions", title: "Promotions", leftSideContent: 1 },
      { id: "trainings", title: "Trainings", leftSideContent: 2 },
      { id: "sick-leave", title: "Sick Leave", leftSideContent: 1 },
    ],
  },
];

const TOP_ACTIONS: TableAction[] = [
  {
    className: "table-delete-action",
    caption: "Delete",
    pressed: true,
    icon: {
      image: RiDeleteBin2Line,
    },
    onClick: () => {},
  },
  {
    caption: "Copy",
    icon: {
      image: RiClipboardFill,
    },
    onClick: () => {},
    subMenu: ({ list }) => list(LIST_OPTIONS),
    variant: "danger",
    styles: {
      dropdownStyle: css`
        min-width: 150px;
      `,
    },
  },
];

const TABS_ITEMS: NavTabTab[] = [
  {
    id: "1",
    title: "Write",
    content: <></>,
    onClick: () => {
      console.log("test tab 1");
    },
    actions: [
      {
        caption: "Discover",
        onClick: () => {
          console.log("Discover clicked");
        },
        icon: {
          image: RiSearchLine,
        },
      },
    ],
  },
  {
    id: "2",
    title: "Review",
    content: <></>,
    onClick: () => {
      console.log("test tab 2");
    },
    actions: [
      {
        caption: "Discover",
        onClick: () => {
          console.log("Discover clicked");
        },
        icon: {
          image: RiSearchLine,
        },
      },
      {
        caption: "Mention",
        onClick: () => {
          console.log("Mention clicked");
        },
        icon: {
          image: RiAtLine,
        },
      },
    ],
  },
];

const LIST_OPTIONS: TipMenuItemProps[] = [
  {
    caption: "Report Phishing",
    icon: {
      image: RiSpam2Line,
      color: "blue",
    },
    onClick: () => console.log("Phishing reported"),
  },
  {
    caption: "Report Junk",
    icon: {
      image: RiForbid2Line,
      color: "red",
    },
    onClick: () => console.log("Junk reported"),
  },
  {
    caption: "Block Sender",
    icon: {
      image: RiShieldLine,
      color: "orange",
    },
    variant: "danger",
    onClick: () => console.log("Sender blocked"),
  },
  {
    caption: "Mark as Read",
    icon: {
      image: RiCheckLine,
      color: "green",
    },
    onClick: () => console.log("Marked as read"),
  },
  {
    caption: "Move to Spam",
    icon: {
      image: RiInboxArchiveLine,
      color: "purple",
    },
    onClick: () => console.log("Moved to spam"),
  },
];
