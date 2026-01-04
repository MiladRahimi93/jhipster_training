import { useEffect, useState, type SetStateAction } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { useFormik } from "formik";
import * as Yup from "yup";
import { BlockUI } from "primereact/blockui";
import { Paginator } from "primereact/paginator";

export default function UserTable() {


type User = {
  id: null;
  name: string;
  fatherName: string;
  age: string;
  email: string;
  phone: string;
  address: string;
};
 
  const initialData = [
    { id: 1, name: "Milad Rahimi", age: 28, fatherName: "Abdul Jamil Rahimi", email: "milad@example.com", phone: "555-1234", address: "123 Main St, Cityville" },
    { id: 2, name: "Sara Ahmadi", age: 25, fatherName: "Hassan Ahmadi", email: "sara@example.com", phone: "555-5678", address: "456 Elm St, Townsville" },
    { id: 3, name: "Reza Karimi", age: 30, fatherName: "Mohammad Karimi", email: "reza@example.com", phone: "555-8765", address: "789 Oak St, Villageville" },
  ];

  const [users, setUsers] = useState(() => {
    const storedUsers = localStorage.getItem("users");
    return storedUsers ? JSON.parse(storedUsers) : initialData;
  });


  const [blocked, setBlocked] = useState(false);
  const buttonText = blocked ? 'Unlock' : 'Lock';

  const [visible, setVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [visibleView, setVisibleView] = useState(false);
  const [viewUser, setViewUser] = useState<User | null>(null);
  // Save to localStorage whenever users change
  useEffect(() => {
    localStorage.setItem("users", JSON.stringify(users));
  }, [users]);

  const registrationSchema = Yup.object().shape({
    userName: Yup.string().min(3).max(20).required("Name is required"),
    fatherName: Yup.string().min(3).max(20).required("Father's Name is required"),
    age: Yup.number().typeError("Age must be a number").min(1).max(120).required("Age is required"),
    email: Yup.string().email("Invalid email format").required("Email is required"),
    phone: Yup.string().min(7).max(15).required("Phone number is required"),
    address: Yup.string().min(5).max(100).required("Address is required"),
  });

  const formik = useFormik({
    initialValues: {
      id: null,
      userName: "",
      fatherName: "",
      age: "",
      email: "",
      phone: "",
      address: "",
    },
    validationSchema: registrationSchema,
    onSubmit: (values) => {
      if (editingUser) {
        // Update existing user
        const updatedUsers = users.map((u: { id: number; }) =>
          u.id === editingUser.id 
            ? {
                ...u,
                name: values.userName,
                fatherName: values.fatherName,
                age: Number(values.age),
                email: values.email,
                phone: values.phone,
                address: values.address,
              }
            : u
        );
        setUsers(updatedUsers);
        console.log("User Updated:", values);
      } else {
        // Add new user
        const newUser = {
          id: users.length + 1,
          name: values.userName,
          fatherName: values.fatherName,
          age: Number(values.age),
          email: values.email,
          phone: values.phone,
          address: values.address,
        };
        setUsers([...users, newUser]);
        console.log("User Added:", newUser);
      }
      setVisible(false);
      setEditingUser(null);
      formik.resetForm();
    },
  });

  const openAddDialog = () => {
    setEditingUser(null);
    formik.resetForm();
    setVisible(true);
  };

  const openEditDialog = (rowData: User) => {
    setEditingUser(rowData);
    formik.setValues({
      id: rowData.id,
      userName: rowData.name,
      fatherName: rowData.fatherName,
      age: rowData.age,
      email: rowData.email,
      phone: rowData.phone,
      address: rowData.address,
    });
    setVisible(true);
  };

  const openUserViewDialog = (rowData: User) => {
    setViewUser(rowData);
    setVisibleView(true);
  };
    
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);

  const onPageChange = (event: { first: SetStateAction<number>; rows: SetStateAction<number>; }) => {
        setFirst(event.first);
        setRows(event.rows);
    };
  const header = (
    <div className="flex justify-content-between align-items-center">
      <span className="text-xl font-bold">User Table</span>
      <Button icon="pi pi-refresh" rounded raised severity="secondary" onClick={() => setUsers([...users])} />
    </div>
  );

  const footer = (
     <div className="card">
        <Paginator first={first} rows={rows} totalRecords={120} rowsPerPageOptions={[10, 20, 30]} onPageChange={onPageChange} />
    </div>
  );

  return (
    <>
    <BlockUI blocked={blocked} template={<i className="pi pi-lock" style={{ fontSize: '3rem' }}></i>}>
    
      <div className="card">
        <DataTable value={users} header={header} footer={footer} responsiveLayout="scroll">
          <Column field="id" header="ID" sortable />
          <Column field="name" header="Name" sortable />
          <Column field="age" header="Age" sortable />
          <Column field="fatherName" header="Father's Name" sortable />
          <Column field="email" header="Email" sortable />
          <Column field="phone" header="Phone" sortable />
          <Column field="address" header="Address" sortable />
          <Column
            header="Actions"
            body={(rowData) => (
              <>
                <Button
                  icon="pi pi-trash"
                  className="p-button-danger p-mr-2 ml-1"
                  onClick={() => setUsers(users.filter((u: { id: unknown; }) => u.id !== rowData.id))}
                />
                <Button
                  icon="pi pi-pencil"
                  className=" ml-1"
                  
                  onClick={() => openEditDialog(rowData)}
                />
                <Button
                  icon="pi pi-eye  ml-1"
                  className="p-button-info p-mr-2 ml-1"
                  onClick={() => {
                    openUserViewDialog(rowData);
                  }}
                />
              </>
            )}
          />
        </DataTable>
      </div>

      <div className="card flex justify-content-end mt-3">
        <Button label="Add User" onClick={openAddDialog} />

        <Dialog header={editingUser ? "Edit User" : "Add User"} visible={visible} style={{ width: "50vw" }} onHide={() => setVisible(false)}>
          <form onSubmit={formik.handleSubmit} className="p-fluid">
            <label htmlFor="userName">Name</label>
            <InputText id="userName" value={formik.values.userName} onChange={(e) => formik.setFieldValue("userName", e.target.value)} />
            {formik.errors.userName && formik.touched.userName && <small className="p-error">{formik.errors.userName}</small>}

            <label htmlFor="fatherName">Father's Name</label>
            <InputText id="fatherName" value={formik.values.fatherName} onChange={(e) => formik.setFieldValue("fatherName", e.target.value)} />
            {formik.errors.fatherName && formik.touched.fatherName && <small className="p-error">{formik.errors.fatherName}</small>}

            <label htmlFor="age">Age</label>
            <InputText id="age" type="number" value={formik.values.age} onChange={(e) => formik.setFieldValue("age", Number(e.target.value))} />
            {formik.errors.age && formik.touched.age && <small className="p-error">{formik.errors.age}</small>}

            <label htmlFor="email">Email</label>
            <InputText id="email" value={formik.values.email} onChange={(e) => formik.setFieldValue("email", e.target.value)} />
            {formik.errors.email && formik.touched.email && <small className="p-error">{formik.errors.email}</small>}

            <label htmlFor="phone">Phone</label>
            <InputText id="phone" value={formik.values.phone} onChange={(e) => formik.setFieldValue("phone", e.target.value)} />
            {formik.errors.phone && formik.touched.phone && <small className="p-error">{formik.errors.phone}</small>}

            <label htmlFor="address">Address</label>
            <InputText id="address" value={formik.values.address} onChange={(e) => formik.setFieldValue("address", e.target.value)} />
            {formik.errors.address && formik.touched.address && <small className="p-error">{formik.errors.address}</small>}

            <Button type="submit" label={editingUser ? "Update" : "Add"} className="p-mt-3 mt-4" severity="success" />
          </form>
        </Dialog>


        <Dialog header="View User" visible={visibleView} style={{ width: "50vw" }} onHide={() => setVisibleView(false)}>
            <div className="p-fluid">
                <div><strong>Name:</strong> {viewUser?.name}</div>
                <div><strong>Father's Name:</strong> {viewUser?.fatherName}</div>
                <div><strong>Age:</strong> {viewUser?.age}</div>
                <div><strong>Email:</strong> {viewUser?.email}</div>
                <div><strong>Phone:</strong> {viewUser?.phone}</div>
                <div><strong>Address:</strong> {viewUser?.address}</div>
            </div>
        </Dialog>
      </div>
    </BlockUI>
    <div className="mt-3 flex flex-column align-items-center">
        <h3>Continue reading?</h3>
        <Button label={buttonText} onClick={() => setBlocked((oldState) => !oldState)}></Button>
    </div>

    </>
  );
}
