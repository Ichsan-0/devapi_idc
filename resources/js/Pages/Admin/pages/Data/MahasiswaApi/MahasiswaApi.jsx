import Card from "@/Components/Card";
import PageBreadcrumb from "@/Components/PageBreadcrumb";
import AdminLayout from "@/Layouts/Admin/AdminLayout";
import MahasiswaApiTable from "@/Components/AdminNew/Tables/MahasiswaApiTable";

const MahasiswaApi = () => {
    return (
        <AdminLayout>
            <div className="flex flex-col">
                <PageBreadcrumb pageTitle="Data Mahasiswa API" />
                <Card title="Data Mahasiswa (Sevima)">
                    <MahasiswaApiTable />
                </Card>
            </div>
        </AdminLayout>
    );
};

export default MahasiswaApi;
