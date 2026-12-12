import { Card } from "./card";
import { Meta, StoryObj } from "@storybook/react";
import {
  RiSpam2Line,
  RiErrorWarningLine,
  RiShieldLine,
  RiCheckDoubleLine,
  RiInboxArchiveLine,
  RiDownload2Line,
  RiLinkM,
  RiSendPlane2Line,
  RiEdit2Line,
  RiArrowUpSLine,
  RiArrowDownSLine,
  RiRefreshLine,
  RiAddBoxLine,
  RiArrowUpDownLine,
  RiArrowDownLine,
  RiArrowUpLine,
} from "@remixicon/react";
import { Toolbar, ToolbarSubMenuList } from "./toolbar";
import { Searchbox } from "./searchbox";
import React, { ChangeEvent, useMemo, useState } from "react";
import { Checkbox } from "./checkbox";
import { Button } from "./button";
import { List, ListGroupContent, ListItemProps } from "./list";
import { css } from "styled-components";
import {
  TableColumn,
  TableSubMenuList,
  Table,
  TableColumnAction,
} from "./table";
import { DormantText } from "./dormant-text";
import { Textbox } from "./textbox";
import { useTheme } from "./../theme/provider";

const meta: Meta<typeof Card> = {
  title: "Content/Card",
  component: Card,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: `
The **Card** component is a flexible container used to group related content and actions within a structured layout. It supports optional headers, footers, interactive controls, and animated content visibility.

Key features include:
- **Flexible Layout**: Supports title, subtitle, content, and footer sections.
- **Customizable Appearance**: Control shadow, border radius, and padding.
- **Header Actions**: Add action buttons or controls to the header area.
- **Closable**: Optional close button for dismissible cards.
- **Toggleable Content**: Collapse or expand content with smooth animations.
- **Animation Support**: Built-in expand/collapse transitions using Framer Motion.
- **Styling Overrides**: Customize each section using CSS props.

This component is ideal for dashboards, panels, grouped content, and modular UI sections.
        `,
      },
    },
  },
  argTypes: {
    shadow: {
      control: {
        type: "select",
        options: ["none", "sm", "md", "lg", "xl", "2xl"],
      },
      description: "Controls the shadow intensity of the card.",
      table: {
        defaultValue: { summary: "sm" },
      },
    },
    radius: {
      control: {
        type: "select",
        options: ["none", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "full"],
      },
      description: "Defines the border radius of the card.",
      table: {
        defaultValue: { summary: "xs" },
      },
    },
    padding: {
      control: {
        type: "select",
        options: [
          "none",
          "sm",
          "md",
          "lg",
          "xl",
          "2xl",
          "3xl",
          "4",
          "5",
          "6",
          "7",
          "8",
          "9",
          "10",
        ],
      },
      description: "Controls the internal spacing of the card.",
      table: {
        defaultValue: { summary: "sm" },
      },
    },
    title: {
      control: "text",
      description: "Main title displayed in the card header.",
    },
    subtitle: {
      control: "text",
      description: "Secondary text displayed below the title.",
    },
    children: {
      control: false,
      description: "Main content rendered inside the card body.",
    },
    footerContent: {
      control: false,
      description: "Content rendered in the footer section.",
    },
    headerActions: {
      control: false,
      description:
        "List of action buttons displayed in the header. An action's `isLoading` shows a spinner on it, eg. while it runs.",
    },
    closable: {
      control: "boolean",
      description: "If true, shows a close button in the top-right corner.",
    },
    onCloseRequest: {
      action: "closed",
      description: "Callback triggered when the close button is clicked.",
    },
    toggleable: {
      control: "boolean",
      description: "Enables collapse/expand behavior for the card content.",
    },
    open: {
      control: "boolean",
      description: "Controls whether the card content is visible.",
    },
    onToggleChange: {
      action: "toggled",
      description: "Callback triggered when the toggle state changes.",
    },
    styles: {
      control: false,
      description: `
Custom styles for different sections of the Card component:

- **containerStyle**: Styles for the outer card container
- **headerStyle**: Styles for the header section
- **contentStyle**: Styles for the main content area
- **footerStyle**: Styles for the footer section
- **titleStyle**: Styles for the title text
- **subtitleStyle**: Styles for the subtitle text
- **headerTitleSectionStyle**: Styles for the title/subtitle wrapper
- **actionContainerStyle**: Styles for the header actions wrapper
      `,
    },
  },
};

export default meta;

type Story = StoryObj<typeof Card>;

export const Default: Story = {
  args: {
    shadow: "sm",
    padding: "sm",
  },
  render: () => {
    const SUB_MENU_LIST: ToolbarSubMenuList[] = [
      {
        caption: "Report Phishing",
        icon: { image: RiSpam2Line, color: "blue" },
        onClick: () => console.log("Phishing reported"),
      },
      {
        caption: "Report Junk",
        icon: { image: RiErrorWarningLine, color: "red" },
        onClick: () => console.log("Junk reported"),
      },
      {
        caption: "Block Sender",
        icon: { image: RiShieldLine, color: "orange" },
        variant: "danger",
        onClick: () => console.log("Sender blocked"),
      },
      {
        caption: "Mark as Read",
        icon: { image: RiCheckDoubleLine, color: "green" },
        onClick: () => console.log("Marked as read"),
      },
      {
        caption: "Move to Spam",
        icon: { image: RiInboxArchiveLine, color: "purple" },
        onClick: () => console.log("Moved to spam"),
      },
      {
        caption: "Download Attachment",
        icon: { image: RiDownload2Line, color: "teal" },
        onClick: () => console.log("Downloading"),
      },
      {
        caption: "Copy Link",
        icon: { image: RiLinkM, color: "gray" },
        onClick: () => console.log("Link copied"),
      },
      {
        caption: "Share",
        icon: { image: RiSendPlane2Line, color: "indigo" },
        variant: "danger",
        onClick: () => console.log("Shared"),
      },
      {
        caption: "Edit",
        icon: { image: RiEdit2Line, color: "yellow" },
        onClick: () => console.log("Edit mode"),
      },
    ];

    return (
      <Card>
        <Toolbar>
          <Toolbar.Menu
            caption="Default"
            icon={{ image: RiSpam2Line, color: "red" }}
            subMenuList={SUB_MENU_LIST}
          />

          <Toolbar.Menu
            caption="Primary"
            variant="primary"
            icon={{ image: RiSpam2Line, color: "white" }}
            subMenuList={SUB_MENU_LIST}
          />

          <Toolbar.Menu
            caption="Danger"
            variant="danger"
            icon={{ image: RiSpam2Line, color: "white" }}
            subMenuList={SUB_MENU_LIST}
          />

          <Toolbar.Menu
            caption="Success"
            variant="success"
            icon={{ image: RiSpam2Line, color: "white" }}
            subMenuList={SUB_MENU_LIST}
          />
        </Toolbar>
      </Card>
    );
  },
};

export const WithHeader: Story = {
  args: {
    shadow: "sm",
    padding: "sm",
    title: "Import dishes",
  },
  render: (args) => {
    interface RestaurantDish {
      name: string;
      image: string;
      price: string;
      theme: string;
    }

    const RESTAURANT_DISHES: RestaurantDish[] = [
      {
        name: "French Toast",
        image: "https://picsum.photos/seed/frenchtoast/200",
        price: "13$",
        theme: "Breakfast",
      },
      {
        name: "Sushi Deluxe",
        image: "https://picsum.photos/seed/sushi/200",
        price: "22$",
        theme: "Japanese",
      },
      {
        name: "Pad Thai",
        image: "https://picsum.photos/seed/padthai/200",
        price: "15$",
        theme: "Thai",
      },
      {
        name: "Tacos Al Pastor",
        image: "https://picsum.photos/seed/tacos/200",
        price: "12$",
        theme: "Mexican",
      },
      {
        name: "Margherita Pizza",
        image: "https://picsum.photos/seed/pizza/200",
        price: "18$",
        theme: "Italian",
      },
      {
        name: "Butter Chicken",
        image: "https://picsum.photos/seed/butterchicken/200",
        price: "16$",
        theme: "Indian",
      },
      {
        name: "Pho Bo",
        image: "https://picsum.photos/seed/phobo/200",
        price: "14$",
        theme: "Vietnamese",
      },
      {
        name: "Croissant & Coffee",
        image: "https://picsum.photos/seed/croissant/200",
        price: "10$",
        theme: "French",
      },
      {
        name: "Cheeseburger",
        image: "https://picsum.photos/seed/cheeseburger/200",
        price: "11$",
        theme: "American",
      },
      {
        name: "Falafel Wrap",
        image: "https://picsum.photos/seed/falafel/200",
        price: "13$",
        theme: "Middle Eastern",
      },
    ];

    const [value, setValue] = useState({
      search: "",
      checked: [] as RestaurantDish[],
    });

    const onChangeValue = (e: ChangeEvent<HTMLInputElement>) => {
      const { name, value: inputValue, checked, type } = e.target;

      if (type === "checkbox") {
        const parsed = JSON.parse(inputValue);
        setValue((prev) => ({
          ...prev,
          [name]: checked
            ? [...prev[name], parsed]
            : prev[name].filter(
                (val: RestaurantDish) => val.name !== parsed.name
              ),
        }));
      } else {
        setValue((prev) => ({ ...prev, [name]: inputValue }));
      }
    };

    const filteredContent = useMemo(() => {
      const searchContent = value.search.toLowerCase().trim();
      return RESTAURANT_DISHES.filter((dish) =>
        dish.name.toLowerCase().includes(searchContent)
      );
    }, [value.search]);

    return (
      <Card
        {...args}
        styles={{
          containerStyle: css`
            padding: 0px;
          `,
        }}
      >
        <div
          style={{
            paddingLeft: "2rem",
            paddingRight: "2rem",
            paddingTop: "1rem",
            paddingBottom: "1rem",
            minWidth: "500px",
          }}
        >
          <Searchbox
            name="search"
            onChange={onChangeValue}
            value={value.search}
            placeholder="Search..."
          />

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.5rem",
              paddingTop: "1rem",
              paddingBottom: "1rem",
            }}
          >
            {filteredContent.map((dish, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: "0.75rem",
                  }}
                >
                  <Checkbox
                    onChange={onChangeValue}
                    value={JSON.stringify(dish)}
                    checked={value.checked.some(
                      (item) => item.name === dish.name
                    )}
                    name="checked"
                  />
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      width: "30px",
                      borderRadius: "0.125rem",
                      overflow: "hidden",
                    }}
                  >
                    <img src={dish.image} />
                  </div>
                  <h3>{dish.name}</h3>
                </div>
                <span>{dish.price}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    );
  },
};

export const WithHeaderAndFooter: Story = {
  render: () => {
    const { mode } = useTheme();

    const LIST_GROUPS: ListGroupContent[] = [
      {
        id: "breakfast",
        title: "Breakfast",
        items: [
          {
            id: "1",
            title: "French Toast",
            subtitle: "Breakfast",
            icon: { image: "https://picsum.photos/seed/frenchtoast/200" },
            rightSideContent: [<span key="1-right-side">13$</span>],
          },
          {
            id: "2",
            title: "Croissant & Coffee",
            subtitle: "French",
            icon: { image: "https://picsum.photos/seed/croissant/200" },
            rightSideContent: [<span key="2-right-side">10$</span>],
          },
          {
            id: "3",
            title: "Sushi Deluxe",
            subtitle: "Japanese",
            icon: { image: "https://picsum.photos/seed/sushi/200" },
            rightSideContent: [<span key="3-right-side">22$</span>],
          },
          {
            id: "4",
            title: "Pad Thai",
            subtitle: "Thai",
            icon: { image: "https://picsum.photos/seed/padthai/200" },
            rightSideContent: [<span key="4-right-side">15$</span>],
          },
          {
            id: "5",
            title: "Tacos Al Pastor",
            subtitle: "Mexican",
            icon: { image: "https://picsum.photos/seed/tacos/200" },
            rightSideContent: [<span key="5-right-side">12$</span>],
          },
        ],
      },
      {
        id: "international-dishes",
        title: "International Dishes",
        items: [
          {
            id: "6",
            title: "Margherita Pizza",
            subtitle: "Italian",
            icon: { image: "https://picsum.photos/seed/pizza/200" },
            rightSideContent: [<span key="6-right-side">18$</span>],
          },
          {
            id: "7",
            title: "Butter Chicken",
            subtitle: "Indian",
            icon: { image: "https://picsum.photos/seed/butterchicken/200" },
            rightSideContent: [<span key="7-right-side">16$</span>],
          },
          {
            id: "8",
            title: "Pho Bo",
            subtitle: "Vietnamese",
            icon: { image: "https://picsum.photos/seed/phobo/200" },
            rightSideContent: [<span key="8-right-side">14$</span>],
          },
          {
            id: "9",
            title: "Cheeseburger",
            subtitle: "American",
            icon: { image: "https://picsum.photos/seed/cheeseburger/200" },
            rightSideContent: [<span key="9-right-side">11$</span>],
          },
          {
            id: "10",
            title: "Falafel Wrap",
            subtitle: "Middle Eastern",
            icon: { image: "https://picsum.photos/seed/falafel/200" },
            rightSideContent: [<span key="10-right-side">13$</span>],
          },
        ],
      },
    ];

    const [groups, setGroups] = useState(LIST_GROUPS);
    const [value, setValue] = useState({
      search: "",
      checked: [] as ListItemProps[],
    });

    const filteredContent = useMemo(() => {
      const searchContent = value.search.toLowerCase().trim();

      return groups
        .map((group) => {
          const matchedItems = group.items.filter(
            (item) =>
              (item.title as string)?.toLowerCase().includes(searchContent) ||
              item.subtitle?.toLowerCase().includes(searchContent)
          );

          const groupMatches = group.title
            .toLowerCase()
            .includes(searchContent);

          if (groupMatches || matchedItems.length > 0) {
            return {
              ...group,
              items: groupMatches ? group.items : matchedItems,
            };
          }

          return null;
        })
        .filter(Boolean);
    }, [value.search, groups]);

    const onChangeValue = (e: ChangeEvent<HTMLInputElement>) => {
      const { name, value: inputValue, checked, type } = e.target;

      if (type === "checkbox") {
        const parsed = JSON.parse(inputValue);
        setValue((prev) => ({
          ...prev,
          [name]: checked
            ? [...prev[name], parsed]
            : prev[name].filter((val: ListItemProps) => val.id !== parsed.id),
        }));
      } else {
        setValue((prev) => ({ ...prev, [name]: inputValue }));
      }
    };

    const reorderItems = (
      oldPosition: number,
      newPosition: number,
      oldGroupId: string,
      newGroupId: string
    ) => {
      if (oldGroupId === newGroupId) {
        return groups.map((group) => {
          if (group.id !== oldGroupId) return group;

          const newItems = [...group.items];
          const [movedItem] = newItems.splice(oldPosition, 1);
          newItems.splice(newPosition, 0, movedItem);

          return {
            ...group,
            items: newItems,
          };
        });
      }

      const itemToMove = groups.find((group) => group.id === oldGroupId)?.items[
        oldPosition
      ];
      if (!itemToMove) return groups;

      return groups.map((group) => {
        if (group.id === oldGroupId) {
          const newItems = group.items.filter(
            (_, index) => index !== oldPosition
          );
          return { ...group, items: newItems };
        }

        if (group.id === newGroupId) {
          const newItems = [...group.items];
          newItems.splice(newPosition, 0, itemToMove);
          return { ...group, items: newItems };
        }

        return group;
      });
    };

    const onDragged = ({
      oldPosition,
      newPosition,
      oldGroupId,
      newGroupId,
    }: {
      oldPosition: number;
      newPosition: number;
      oldGroupId: string;
      newGroupId: string;
    }) => {
      const updatedGroups = reorderItems(
        oldPosition,
        newPosition,
        oldGroupId,
        newGroupId
      );

      setGroups(updatedGroups);
    };

    const DataItems = filteredContent.flatMap((data) => data.items);

    const ContentCard = (
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Checkbox
            onChange={(e) => {
              if (e.target.checked) {
                setValue((prev) => ({ ...prev, checked: DataItems }));
              } else {
                setValue((prev) => ({ ...prev, checked: [] }));
              }
            }}
            checked={value.checked.length === DataItems.length}
            indeterminate={
              value.checked.length > 0 &&
              value.checked.length < DataItems.length
            }
          />
          <span>Select all ({value.checked.length})</span>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: "4px",
          }}
        >
          <Button>Cancel</Button>
          <Button variant="primary">Import</Button>
        </div>
      </div>
    );

    return (
      <Card
        title="Systatum Food Services"
        subtitle="Fueling innovation with every bite."
        headerActions={[
          {
            caption: "Edit fields",
            disabled: value.checked.length === 0,
            icon: { image: RiEdit2Line },
            onClick: () => {
              console.log(`Delete ${value.checked.length} clicked`);
            },
          },
        ]}
        styles={{
          containerStyle: css`
            padding-left: 0px;
            padding-right: 0px;
          `,
          headerStyle: css`
            padding-left: 15px;
            padding-right: 15px;
          `,
          footerStyle: css`
            padding-left: 20px;
            padding-right: 20px;
            border-top: 1px solid ${mode === "dark" ? "transparent" : "#d1d5db"};
          `,
        }}
        footerContent={ContentCard}
      >
        <List
          searchable
          selectable
          draggable
          onDragged={onDragged}
          onSearchRequested={onChangeValue}
          styles={{
            containerStyle: css`
              padding: 16px;
              min-width: 400px;
            `,
          }}
        >
          {filteredContent.map((group, index) => {
            return (
              <List.Group key={index} id={group.id} title={group.title}>
                {group.items.map((list, i) => (
                  <List.Item
                    key={i}
                    groupId={group.id}
                    styles={list.styles}
                    id={list.id}
                    subtitle={list.subtitle}
                    title={list.title}
                    icon={list.icon}
                    onClick={() => {
                      const isAlreadyChecked = value.checked.some(
                        (check) => check.id.toString() === list.id.toString()
                      );

                      onChangeValue({
                        target: {
                          name: "checked",
                          value: JSON.stringify({
                            id: list.id,
                            title: list.title,
                            subtitle: list.subtitle,
                          }),
                          type: "checkbox",
                          checked: !isAlreadyChecked,
                        },
                      } as ChangeEvent<HTMLInputElement>);
                    }}
                    rightSideContent={list.rightSideContent}
                    onSelected={onChangeValue}
                    selectedOptions={{
                      checked: value.checked.some(
                        (check) => check.id.toString() === list.id.toString()
                      ),
                      value: JSON.stringify({
                        id: list.id,
                        title: list.title,
                        subtitle: list.subtitle,
                      }),
                    }}
                  />
                ))}
              </List.Group>
            );
          })}
        </List>
      </Card>
    );
  },
};

export const WithFullWidthContent: Story = {
  render: () => {
    const [value, setValue] = useState({
      title: "Department",
      subtitle: "Departments and their leaders",
    });
    const [oldValue, setOldValue] = useState({
      title: value.title,
      subtitle: value.subtitle,
    });

    const columnActions = (id?: DepartmentKeys): TableColumnAction => ({
      subMenu: ({ list }) => list(COLUMN_ACTIONS(id)),
      title: "Column Action",
    });

    const columns: TableColumn[] = [
      {
        id: "name",
        caption: "Name",
        actions: columnActions,
      },
      {
        id: "code",
        caption: "Code",
        actions: columnActions,
      },
      {
        id: "lead",
        caption: "Lead",
        actions: columnActions,
      },
      {
        id: "members",
        caption: "Members",
        actions: columnActions,
      },
    ];

    const DEPARTMENTS = [
      {
        name: "Executive Office",
        code: "EXE",
        lead: "Adam Hakarsa",
        members: "3",
      },
      {
        name: "Engineering Department",
        code: "ENG",
        lead: "Mohamad Naufal Alim",
        members: "15",
      },
      {
        name: "Human Resources Department",
        code: "HRD",
        lead: "Aisha Rahman",
        members: "6",
      },
      {
        name: "Finance Department",
        code: "FIN",
        lead: "Budi Santoso",
        members: "8",
      },
      {
        name: "Marketing Department",
        code: "MKT",
        lead: "Nadia Putri",
        members: "10",
      },
      {
        name: "Product Department",
        code: "PRD",
        lead: "Rizky Setiawan",
        members: "7",
      },
      {
        name: "Customer Success Department",
        code: "CSD",
        lead: "Tania Lestari",
        members: "5",
      },
      {
        name: "Operations Department",
        code: "OPS",
        lead: "Dimas Saputra",
        members: "9",
      },
      {
        name: "Legal Department",
        code: "LGL",
        lead: "Anita Kusuma",
        members: "4",
      },
      {
        name: "IT Support Department",
        code: "IT",
        lead: "Fajar Nugroho",
        members: "12",
      },
    ];

    const [rows, setRows] = useState(DEPARTMENTS);

    type DepartmentKeys = keyof (typeof DEPARTMENTS)[number];

    const handleSortingRequested = ({
      mode,
      column,
    }: {
      mode: "asc" | "desc" | "original";
      column: DepartmentKeys;
    }) => {
      if (mode === "original") {
        setRows([...DEPARTMENTS]);
        return;
      }

      const sorted = [...rows].sort((a, b) => {
        const aVal = a[column];
        const bVal = b[column];
        return typeof aVal === "string" && typeof bVal === "string"
          ? mode === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal)
          : 0;
      });

      setRows(sorted);
    };

    const handleItemsSelected = (data: string[]) => {
      console.log("Selected rows:", data);
    };

    const COLUMN_ACTIONS = (columnId: DepartmentKeys): TableSubMenuList[] => {
      return [
        {
          caption: "Sort Ascending",
          icon: { image: RiArrowUpSLine, color: "gray" },
          onClick: () => {
            handleSortingRequested({ mode: "asc", column: columnId });
          },
        },
        {
          caption: "Sort Descending",
          icon: { image: RiArrowDownSLine, color: "gray" },
          onClick: () => {
            handleSortingRequested({ mode: "desc", column: columnId });
          },
        },
        {
          caption: "Reset Sorting",
          icon: { image: RiRefreshLine, color: "gray" },
          onClick: () => {
            handleSortingRequested({ mode: "original", column: columnId });
          },
        },
      ];
    };

    const ROW_ACTION = (rowId: string): TableSubMenuList[] => {
      return [
        {
          caption: "Edit",
          icon: { image: RiEdit2Line, color: "gray" },
          onClick: () => {
            console.log(`${rowId} was edited`);
          },
        },
      ];
    };

    const renderDormantTextField = (
      name: "title" | "subtitle",
      sizeText?: number
    ) => {
      return (
        <DormantText
          acceptChangeOn={"enter"}
          content={value?.[name]}
          cancelable
          onActive={() => {
            setOldValue(value);
          }}
          styles={{
            dormantedStyle: css`
              padding: 0px;
            `,
          }}
          dormantedFontSize={sizeText ?? 16}
          onCancelRequested={() => {
            setValue((prev) => ({ ...prev, [name]: oldValue.title }));
          }}
        >
          <Textbox
            value={value?.[name]}
            onChange={(e) =>
              setValue((prev) => ({ ...prev, [name]: e.target.value }))
            }
          />
        </DormantText>
      );
    };

    return (
      <Card
        title={renderDormantTextField("title")}
        subtitle={renderDormantTextField("subtitle", 14)}
        styles={{
          titleStyle: css`
            width: 100%;
          `,
          headerTitleSectionStyle: css`
            width: 100%;
          `,
          containerStyle: css`
            padding-left: 0px;
            padding-right: 0px;
            min-width: 1000px;
            padding-bottom: 0px;
          `,
          headerStyle: css`
            padding-left: 15px;
            padding-right: 15px;
          `,
        }}
        headerActions={[
          {
            caption: "Add",
            icon: { image: RiAddBoxLine },
            onClick: () => {
              console.log(`Add button was clicked`);
            },
          },
        ]}
      >
        <Table
          selectable
          styles={{
            tableBodyStyle: css`
              max-height: 400px;
            `,
          }}
          columns={columns}
          onItemsSelected={handleItemsSelected}
          labels={{ totalSelectedItemText: (n) => `${n} Department selected` }}
        >
          {rows.map((rowValue, rowIndex) => (
            <Table.Row
              onClick={({ toggleCheckbox }) => {
                console.log(
                  `Selected to this ${`${rowValue.name}-${rowValue.code}-${rowValue.lead}-${rowValue.members}`}`
                );
                toggleCheckbox();
              }}
              key={rowIndex}
              rowId={`${rowValue.name}-${rowValue.code}-${rowValue.lead}-${rowValue.members}`}
              actions={ROW_ACTION}
              content={[
                rowValue.name,
                rowValue.code,
                rowValue.lead,
                rowValue.members,
              ]}
            />
          ))}
        </Table>
      </Card>
    );
  },
};

export const Toggleable: Story = {
  render: () => {
    const [isOpen1, setIsOpen1] = useState(true);
    const [isOpen2, setIsOpen2] = useState(true);

    const sortRows = <T,>(
      rows: T[],
      original: T[],
      mode: "asc" | "desc" | "original",
      column: keyof T
    ): T[] => {
      if (mode === "original") return [...original];

      return [...rows].sort((a, b) => {
        const aVal = a[column];
        const bVal = b[column];

        if (typeof aVal === "string" && typeof bVal === "string") {
          return mode === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }

        return 0;
      });
    };

    const renderTable = <T extends Record<string, any>>({
      columns,
      rows,
      setRows,
      originalData,
      getRowId,
    }: {
      columns: TableColumn[];
      rows: T[];
      setRows: React.Dispatch<React.SetStateAction<T[]>>;
      originalData: T[];
      getRowId: (row: T) => string;
    }) => {
      const handleSorting = ({
        mode,
        column,
      }: {
        mode: "asc" | "desc" | "original";
        column: keyof T;
      }) => {
        const sorted = sortRows(rows, originalData, mode, column);
        setRows(sorted);
      };

      const sortableColumns: TableColumn[] = columns.map((column) => ({
        ...column,
        actions: () => ({
          title: "Sort",
          icon: { image: RiArrowUpDownLine },
          subMenu: ({ list }) =>
            list([
              {
                caption: "Sort Ascending",
                icon: { image: RiArrowUpLine },
                onClick: () =>
                  handleSorting({
                    mode: "asc",
                    column: column.id as keyof T,
                  }),
              },
              {
                caption: "Sort Descending",
                icon: { image: RiArrowDownLine },
                onClick: () =>
                  handleSorting({
                    mode: "desc",
                    column: column.id as keyof T,
                  }),
              },
              {
                caption: "Reset Sorting",
                icon: { image: RiArrowUpDownLine },
                onClick: () =>
                  handleSorting({
                    mode: "original",
                    column: column.id as keyof T,
                  }),
              },
            ]),
        }),
      }));

      return (
        <Table
          styles={{
            tableBodyStyle: css`
              max-height: 160px;
            `,
          }}
          selectable
          columns={sortableColumns}
        >
          {rows.map((row, index) => (
            <Table.Row
              key={index}
              rowId={getRowId(row)}
              content={columns.map((col) => row[col.id])}
            />
          ))}
        </Table>
      );
    };

    const DEPARTMENTS = [
      {
        departmentName: "Excecutive",
        head: "Adam Hakarsa",
        employeeCount: "25",
        budget: "$1,020,000",
      },
      {
        departmentName: "Engineering",
        head: "Alim Naufal",
        employeeCount: "12",
        budget: "$100,000",
      },
      {
        departmentName: "Human Resources",
        head: "Rizky Pratama",
        employeeCount: "8",
        budget: "$30,000",
      },
      {
        departmentName: "Finance",
        head: "Aira Amira Fairuz",
        employeeCount: "6",
        budget: "$60,000",
      },
      {
        departmentName: "Customer Support",
        head: "Dewi Lestari",
        employeeCount: "15",
        budget: "$50,000",
      },
    ];

    const departmentColumns: TableColumn[] = [
      { id: "departmentName", caption: "Department" },
      { id: "head", caption: "Department Head" },
      { id: "employeeCount", caption: "Employees" },
      { id: "budget", caption: "Annual Budget" },
    ];

    const [departmentRows, setDepartmentRows] = useState(DEPARTMENTS);

    const ASSETS = [
      {
        assetName: "MacBook Pro M4",
        category: "Laptop",
        assignedTo: "Adam Hakarsa",
        condition: "Excellent",
      },
      {
        assetName: "MacBook Pro M3",
        category: "Laptop",
        assignedTo: "Alim Naufal",
        condition: "Excellent",
      },
      {
        assetName: "iPhone 15",
        category: "Mobile Device",
        assignedTo: "Siti Azzahra",
        condition: "Excellent",
      },
      {
        assetName: "Ergonomic Chair",
        category: "Furniture",
        assignedTo: "Gunawan Saputra",
        condition: "Good",
      },
      {
        assetName: "Meeting Room Projector",
        category: "Equipment",
        assignedTo: "Shared",
        condition: "Needs Maintenance",
      },
    ];

    const assetColumns: TableColumn[] = [
      { id: "assetName", caption: "Asset Name" },
      { id: "category", caption: "Category" },
      { id: "assignedTo", caption: "Assigned To" },
      { id: "condition", caption: "Condition" },
    ];

    const [assetRows, setAssetRows] = useState(ASSETS);

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "32px",
          padding: "16px",
        }}
      >
        <Card
          title="Toggleable without actions"
          subtitle="Organizational Structure"
          toggleable
          open={isOpen1}
          onToggleChange={setIsOpen1}
          styles={{
            containerStyle: css`
              padding-left: 0px;
              padding-right: 0px;
              min-width: 1000px;
              padding-bottom: 0px;
            `,
            headerStyle: css`
              padding-left: 15px;
              padding-right: 15px;
            `,
          }}
        >
          {renderTable({
            columns: departmentColumns,
            rows: departmentRows,
            setRows: setDepartmentRows,
            originalData: DEPARTMENTS,
            getRowId: (row) => row.departmentName,
          })}
        </Card>

        <Card
          title="Toggleable with actions"
          subtitle="Asset Inventory Management"
          toggleable
          open={isOpen2}
          onToggleChange={setIsOpen2}
          headerActions={[
            {
              caption: "Add",
              icon: { image: RiAddBoxLine },
              onClick: () => {
                console.log(`Add button was clicked`);
              },
            },
            {
              caption: "Archive",
              icon: { image: RiInboxArchiveLine },
              onClick: () => {
                console.log(`Archive button was clicked`);
              },
            },
          ]}
          styles={{
            containerStyle: css`
              padding-left: 0px;
              padding-right: 0px;
              min-width: 1000px;
              padding-bottom: 0px;
            `,
            headerStyle: css`
              padding-left: 15px;
              padding-right: 15px;
            `,
          }}
        >
          {renderTable({
            columns: assetColumns,
            rows: assetRows,
            setRows: setAssetRows,
            originalData: ASSETS,
            getRowId: (row) => row.assetName,
          })}
        </Card>
      </div>
    );
  },
};
