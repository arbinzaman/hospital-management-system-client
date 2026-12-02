import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaEdit } from "react-icons/fa";
import Spinner from "../../../Shared/Spinner";
import PageHeader from "../../../Shared/PageHeader";
import SubCategories from "./Subcategories/SubCategories";
import { apiFetch } from "../../../../services/api";

const CategoryDetails = () => {
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refetch, setRefetch] = useState(true);
  const { categoryId } = useParams();

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiFetch(`/category/${categoryId}`).then((data) => {
      if (active) {
        setCategory(data?.data || null);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [categoryId, refetch]);

  if (loading) return <Spinner label="Loading category..." />;
  if (!category) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={category.name}
        subtitle={category.description || "Diagnostic department & test subcategories"}
        backTo="/categories"
        backLabel="Back to Test Catalog"
        actions={
          <Link to={`/category/update/${categoryId}`} className="hms-btn-outline text-xs">
            <FaEdit className="w-3.5 h-3.5" />
            Edit Department
          </Link>
        }
      />

      <SubCategories
        expense={category}
        refetch={refetch}
        setRefetch={setRefetch}
      />
    </div>
  );
};

export default CategoryDetails;
