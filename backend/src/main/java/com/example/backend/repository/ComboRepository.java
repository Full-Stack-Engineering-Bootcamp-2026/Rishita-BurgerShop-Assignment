package com.example.backend.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
//import org.springframework.data.jpa.repository.cdi.JpaRepositoryExtension;
import org.springframework.stereotype.Repository;

import com.example.backend.model.Combo;

@Repository
public interface ComboRepository extends JpaRepository<Combo, Long> {
	@Query("select  distinct c from Combo c left join fetch c.products")
	List<Combo> findAllWithProducts();
}
